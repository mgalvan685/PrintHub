using System.Text.Json;
using FluentValidation;
using FluentValidation.Results;
using Moq;
using PrintHub.Database.Models;
using PrintHub.DTOs;
using PrintHub.Legacy.Models;
using PrintHub.Legacy.Services;
using PrintHub.Services.Interfaces;

namespace PrintHub.LegacyImport_Tests;

public class ImportServiceTests
{
    private readonly Mock<IFilamentService> _filaments = new();
    private readonly Mock<IMaterialService> _materials = new();
    private readonly Mock<IProjectService> _projects = new();
    private readonly Mock<IValidator<NewFilamentDto>> _filamentValidator = new();
    private readonly Mock<IValidator<NewMaterialDto>> _materialValidator = new();
    private readonly Mock<IValidator<NewProjectDto>> _projectValidator = new();
    private readonly ImportService _service;

    public ImportServiceTests()
    {
        _filaments.Setup(service => service.FindByLegacyIdAsync(It.IsAny<int>()))
            .ReturnsAsync((Filament?)null);
        _materials.Setup(service => service.FindByLegacyIdAsync(It.IsAny<int>()))
            .ReturnsAsync((Material?)null);
        _projects.Setup(service => service.FindByLegacyIdAsync(It.IsAny<int>()))
            .ReturnsAsync((Project?)null);

        _filamentValidator.Setup(validator => validator.Validate(It.IsAny<NewFilamentDto>()))
            .Returns(new ValidationResult());
        _materialValidator.Setup(validator => validator.Validate(It.IsAny<NewMaterialDto>()))
            .Returns(new ValidationResult());
        _projectValidator.Setup(validator => validator.Validate(It.IsAny<NewProjectDto>()))
            .Returns(new ValidationResult());

        _service = new ImportService(
            _filaments.Object,
            _materials.Object,
            _projects.Object,
            _filamentValidator.Object,
            _materialValidator.Object,
            _projectValidator.Object);
    }

    [Fact]
    public async Task ImportFilamentsAsync_SkipsExistingLegacyIdsAndImportsNewItems()
    {
        _filaments.Setup(service => service.FindByLegacyIdAsync(10))
            .ReturnsAsync(new Filament { Id = 100 });
        _filaments.Setup(service => service.CreateFilamentAsync(It.IsAny<NewFilamentDto>()))
            .ReturnsAsync(new FilamentDto { Id = 101 });
        var json = JsonSerializer.Serialize(new[]
        {
            new LegacyFilamentImport { Id = 10 },
            new LegacyFilamentImport { Id = 11 }
        });

        var result = await _service.ImportFilamentsAsync(json);

        Assert.Single(result.Imported);
        Assert.Equal(101, result.Imported[0].Id);
        Assert.Empty(result.Errors);
        _filaments.Verify(service => service.CreateFilamentAsync(
            It.Is<NewFilamentDto>(dto => dto.Legacy_Id == 11)), Times.Once);
    }

    [Fact]
    public async Task ImportMaterialsAsync_SkipsItemsWithExistingLegacyIds()
    {
        _materials.Setup(service => service.FindByLegacyIdAsync(20))
            .ReturnsAsync(new Material { Id = 200 });
        var json = JsonSerializer.Serialize(new[]
        {
            new LegacyMaterialImport { Id = 20 }
        });

        var result = await _service.ImportMaterialsAsync(json);

        Assert.Empty(result.Imported);
        Assert.Empty(result.Errors);
        _materials.Verify(service => service.CreateMaterialAsync(It.IsAny<NewMaterialDto>()), Times.Never);
    }

    [Fact]
    public async Task ImportProjectsAsync_SkipsItemsWithExistingLegacyIds()
    {
        _projects.Setup(service => service.FindByLegacyIdAsync(30))
            .ReturnsAsync(new Project { Id = 300 });
        var json = JsonSerializer.Serialize(new[] { CreateLegacyProject(30) });

        var result = await _service.ImportProjectsAsync(json, defaultPrinterId: 1);

        Assert.Empty(result.Imported);
        Assert.Empty(result.Errors);
        _projects.Verify(service => service.CreateProjectAsync(
            It.IsAny<NewProjectDto>(), It.IsAny<int>()), Times.Never);
    }

    [Fact]
    public async Task ImportProjectsAsync_ConvertsTimeAndMaterialUsageBeforeCreatingProject()
    {
        _filaments.Setup(service => service.FindByLegacyIdAsync(40))
            .ReturnsAsync(new Filament { Id = 400 });
        _materials.Setup(service => service.FindByLegacyIdAsync(50))
            .ReturnsAsync(new Material { Id = 500, Units = "ft" });
        NewProjectDto? capturedDto = null;
        _projects.Setup(service => service.CreateProjectAsync(
                It.IsAny<NewProjectDto>(), It.IsAny<int>()))
            .Callback<NewProjectDto, int>((dto, _) => capturedDto = dto)
            .ReturnsAsync(new ProjectDto { Id = 600 });
        var project = CreateLegacyProject(60);
        project.PrintTime = "01:30:00";
        project.LaborMinutes = 90;
        project.Filaments.Add(new LegacyProjectFilamentUsage
        {
            FilamentUsed = new LegacyFilamentImport { Id = 40 },
            AmountUsed = 25
        });
        project.Materials = new List<LegacyProjectMaterialUsage>
        {
            new()
            {
                MaterialUsed = new LegacyMaterialImport { Id = 50 },
                UsageUnit = "in",
                AmountUsed = 24
            }
        };

        var result = await _service.ImportProjectsAsync(
            JsonSerializer.Serialize(new[] { project }), defaultPrinterId: 7);

        Assert.Single(result.Imported);
        Assert.Empty(result.Errors);
        Assert.NotNull(capturedDto);
        Assert.Equal(60, capturedDto.Legacy_Id);
        Assert.Equal(7, capturedDto.Printer_ID);
        Assert.Equal(1.5m, capturedDto.Print_Time);
        Assert.Equal(1.5m, capturedDto.Finishing_Time);
        Assert.Equal(400, Assert.Single(capturedDto.Filaments).Filament_ID);
        Assert.Equal(25, capturedDto.Filaments[0].Usage_G);
        Assert.Equal(500, Assert.Single(capturedDto.Materials).Material_ID);
        Assert.Equal(2m, capturedDto.Materials[0].Usage);
    }

    [Fact]
    public async Task ImportProjectsAsync_ReportsMissingFilamentAndDoesNotCreateProject()
    {
        var project = CreateLegacyProject(70);
        project.Filaments.Add(new LegacyProjectFilamentUsage
        {
            FilamentUsed = new LegacyFilamentImport { Id = 999 },
            AmountUsed = 10
        });

        var result = await _service.ImportProjectsAsync(
            JsonSerializer.Serialize(new[] { project }), defaultPrinterId: 1);

        var error = Assert.Single(result.Errors);
        Assert.Equal(70, error.ItemId);
        Assert.Contains("Filament Legacy_Id 999 not found", error.Message);
        Assert.Empty(result.Imported);
        _projects.Verify(service => service.CreateProjectAsync(
            It.IsAny<NewProjectDto>(), It.IsAny<int>()), Times.Never);
    }

    [Fact]
    public async Task ImportProjectsAsync_ReportsMissingMaterialAndDoesNotCreateProject()
    {
        var project = CreateLegacyProject(80);
        project.Materials = new List<LegacyProjectMaterialUsage>
        {
            new()
            {
                MaterialUsed = new LegacyMaterialImport { Id = 888 },
                UsageUnit = "ea",
                AmountUsed = 1
            }
        };

        var result = await _service.ImportProjectsAsync(
            JsonSerializer.Serialize(new[] { project }), defaultPrinterId: 1);

        var error = Assert.Single(result.Errors);
        Assert.Equal(80, error.ItemId);
        Assert.Contains("Material Legacy_Id 888 not found", error.Message);
        Assert.Empty(result.Imported);
        _projects.Verify(service => service.CreateProjectAsync(
            It.IsAny<NewProjectDto>(), It.IsAny<int>()), Times.Never);
    }

    [Fact]
    public async Task ImportProjectsAsync_ReportsUnsupportedMaterialConversionAndDoesNotCreateProject()
    {
        _materials.Setup(service => service.FindByLegacyIdAsync(90))
            .ReturnsAsync(new Material { Id = 900, Units = "g" });
        var project = CreateLegacyProject(91);
        project.Materials = new List<LegacyProjectMaterialUsage>
        {
            new()
            {
                MaterialUsed = new LegacyMaterialImport { Id = 90 },
                UsageUnit = "ft",
                AmountUsed = 2
            }
        };

        var result = await _service.ImportProjectsAsync(
            JsonSerializer.Serialize(new[] { project }), defaultPrinterId: 1);

        var error = Assert.Single(result.Errors);
        Assert.Equal(91, error.ItemId);
        Assert.Contains("Unsupported material unit conversion", error.Message);
        Assert.Empty(result.Imported);
        _projects.Verify(service => service.CreateProjectAsync(
            It.IsAny<NewProjectDto>(), It.IsAny<int>()), Times.Never);
    }

    private static LegacyProjectImport CreateLegacyProject(int id) => new()
    {
        Id = id,
        Name = $"Legacy project {id}",
        PrintTime = "00:30:00",
        Filaments = new List<LegacyProjectFilamentUsage>()
    };
}
