using AutoMapper;
using FluentValidation;
using Microsoft.EntityFrameworkCore;
using Moq;
using PrintHub.Database;
using PrintHub.Database.Models;
using PrintHub.DTOs;
using PrintHub.Services;

namespace PrintHub.LegacyImport_Tests;

public sealed class ProjectServicePersistenceTests : IDisposable
{
    private readonly PrintHubContext _context;
    private readonly ProjectService _service;
    private readonly Printer _printer;
    private readonly Filament _filament;
    private readonly Material _material;

    public ProjectServicePersistenceTests()
    {
        var options = new DbContextOptionsBuilder<PrintHubContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        _context = new PrintHubContext(options);

        _printer = new Printer
        {
            Brand = "Test brand",
            Type = "FDM",
            Name = "Test printer",
            Power_Per_Hour = 0.5m
        };
        _filament = new Filament
        {
            Brand = "Test brand",
            Material = "PLA",
            Texture = "Matte",
            Color = "Black",
            Weight_Grams = 1000,
            Cost = 20
        };
        _material = new Material
        {
            Name = "Test material",
            Initial_Cost = 12,
            Units = "each",
            Total_Material = 10,
            Cost_Per_Unit = 1.2m
        };

        _context.AddRange(_printer, _filament, _material);
        _context.SaveChanges();

        var mapper = new Mock<IMapper>();
        mapper.Setup(m => m.Map<ProjectDto>(It.IsAny<Project>()))
            .Returns((Project project) => new ProjectDto
            {
                Id = project.Id,
                Name = project.Name,
                Printer_ID = project.Printer_ID
            });

        _service = new ProjectService(
            _context,
            mapper.Object,
            Mock.Of<IValidator<NewProjectDto>>(),
            Mock.Of<IValidator<UpdateProjectDto>>());
    }

    [Fact]
    public async Task CreateProjectAsync_WithLegacyId_PersistsProjectAndRelatedRecordsTogether()
    {
        var dto = new NewProjectDto
        {
            Name = "Imported project",
            Printer_ID = _printer.Id,
            Print_Time = 2,
            Finishing_Time = 0.5m,
            Filaments = new List<NewProjectFilamentDto>
            {
                new() { Filament_ID = _filament.Id, Usage_G = 50 }
            },
            Materials = new List<NewProjectMaterialDto>
            {
                new() { Material_ID = _material.Id, Usage = 2 }
            }
        };

        var result = await _service.CreateProjectAsync(dto, legacyId: 123);

        Assert.True(result.Id > 0);
        var project = await _context.Projects
            .Include(item => item.ProjectFilaments)
            .Include(item => item.ProjectMaterials)
            .SingleAsync();
        var filamentUse = Assert.Single(project.ProjectFilaments);
        var materialUse = Assert.Single(project.ProjectMaterials);

        Assert.Equal(123, project.Legacy_Id);
        Assert.Equal(_printer.Id, project.Printer_ID);
        Assert.Equal(50, filamentUse.Usage_G);
        Assert.Equal(0.02m, filamentUse.Cost_At_Time);
        Assert.Equal(_material.Id, materialUse.Material_ID);
        Assert.Equal(2, materialUse.Usage);
        Assert.Equal("each", materialUse.Units);
        Assert.Equal(1.2m, materialUse.Cost_At_Time);
    }

    [Fact]
    public async Task CreateProjectAsync_WithMissingFilament_ThrowsWithoutSavingProject()
    {
        var dto = CreateProjectDto();
        dto.Filaments.Add(new NewProjectFilamentDto { Filament_ID = int.MaxValue, Usage_G = 10 });

        var exception = await Assert.ThrowsAsync<ValidationException>(
            () => _service.CreateProjectAsync(dto, legacyId: 124));

        Assert.Contains($"Filament {int.MaxValue} does not exist", exception.Message);
        Assert.Empty(await _context.Projects.ToListAsync());
        Assert.Empty(await _context.ProjectFilaments.ToListAsync());
    }

    [Fact]
    public async Task CreateProjectAsync_WithMissingMaterial_ThrowsWithoutSavingProject()
    {
        var dto = CreateProjectDto();
        dto.Materials.Add(new NewProjectMaterialDto { Material_ID = int.MaxValue, Usage = 1 });

        var exception = await Assert.ThrowsAsync<ValidationException>(
            () => _service.CreateProjectAsync(dto, legacyId: 125));

        Assert.Contains($"Material {int.MaxValue} does not exist", exception.Message);
        Assert.Empty(await _context.Projects.ToListAsync());
        Assert.Empty(await _context.ProjectFilaments.ToListAsync());
        Assert.Empty(await _context.ProjectMaterials.ToListAsync());
    }

    [Fact]
    public async Task FindByLegacyIdAsync_ReturnsMatchingProject()
    {
        var existingProject = new Project
        {
            Legacy_Id = 126,
            Name = "Existing imported project",
            Printer_ID = _printer.Id
        };
        _context.Projects.Add(existingProject);
        await _context.SaveChangesAsync();

        var result = await _service.FindByLegacyIdAsync(126);

        Assert.NotNull(result);
        Assert.Equal(existingProject.Id, result.Id);
        Assert.Equal(126, result.Legacy_Id);
    }

    private NewProjectDto CreateProjectDto() => new()
    {
        Name = "Test project",
        Printer_ID = _printer.Id,
        Filaments = new List<NewProjectFilamentDto>(),
        Materials = new List<NewProjectMaterialDto>()
    };

    public void Dispose() => _context.Dispose();
}
