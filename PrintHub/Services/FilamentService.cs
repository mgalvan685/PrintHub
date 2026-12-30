using FluentValidation;
using Microsoft.CodeAnalysis;
using Microsoft.EntityFrameworkCore;
using PrintHub.Database;
using PrintHub.Database.Models;
using PrintHub.DTOs;
using PrintHub.Services.Interfaces;

namespace PrintHub.Services;

public class FilamentService : BaseService, IFilamentService
{
    private readonly PrintHubContext _context;
    private readonly IValidator<NewFilamentDto> _newValidator;
    private readonly IValidator<UpdateFilamentDto> _updateValidator;

    public FilamentService(PrintHubContext context, IValidator<NewFilamentDto> newValidator, IValidator<UpdateFilamentDto> updateValidator)
    {
        _context = context;
        _newValidator = newValidator;
        _updateValidator = updateValidator;
    }

    public async Task<FilamentDto> CreateFilamentAsync(NewFilamentDto dto)
    {
        var validationResult = await _newValidator.ValidateAsync(dto);
        if (!validationResult.IsValid)
            throw new ValidationException(validationResult.Errors);

        var filament = new Filament
        {
            Brand = dto.Brand,
            Material = dto.Material,
            Texture = dto.Texture,
            Color = dto.Color,
            Weight_Grams = dto.Weight_Grams,
            Cost = dto.Cost
        };

        SetCreatedFields(filament);

        _context.Filaments.Add(filament);
        await _context.SaveChangesAsync();

        return new FilamentDto
        {
            Id = filament.Id,
            Brand = filament.Brand,
            Material = filament.Material,
            Texture = filament.Texture,
            Color = filament.Color,
            Weight_Grams = filament.Weight_Grams,
            Cost = filament.Cost
        };
    }

    public async Task<FilamentDto?> GetByIdAsync(int id)
    {
        var filament = await _context.Filaments
            .AsNoTracking()
            .FirstOrDefaultAsync(f => f.Id == id);

        if (filament == null)
            return null;

        return new FilamentDto
        {
            Id = filament.Id,
            Brand = filament.Brand,
            Material = filament.Material,
            Texture = filament.Texture,
            Color = filament.Color,
            Weight_Grams = filament.Weight_Grams,
            Cost = filament.Cost,
            CanDelete = !await _context.ProjectFilaments
                .AnyAsync(x => x.Filament_ID == filament.Id)
        };
    }

    public async Task<List<FilamentDto>> GetAllAsync()
    {
        return await _context.Filaments
            .AsNoTracking()
            .Select(f => new FilamentDto
            {
                Id = f.Id,
                Brand = f.Brand,
                Material = f.Material,
                Texture = f.Texture,
                Color = f.Color,
                Weight_Grams = f.Weight_Grams,
                Cost = f.Cost,
                CanDelete = !_context.ProjectFilaments.Any(x => x.Filament_ID == f.Id)
            })
            .ToListAsync();
    }

    public async Task<FilamentDto?> UpdateFilamentAsync(int id, UpdateFilamentDto dto)
    {
        var validationResult = await _updateValidator.ValidateAsync(dto);
        if (!validationResult.IsValid)
            throw new ValidationException(validationResult.Errors);

        var filament = await _context.Filaments.FirstOrDefaultAsync(f => f.Id == id);
        if (filament == null)
            return null;

        filament.Brand = dto.Brand ?? filament.Brand;
        filament.Material = dto.Material ?? filament.Material;
        filament.Texture = dto.Texture ?? filament.Texture;
        filament.Color = dto.Color ?? filament.Color;
        filament.Weight_Grams = dto.Weight_Grams ?? filament.Weight_Grams;
        filament.Cost = dto.Cost ?? filament.Cost;

        SetUpdatedFields(filament);

        await _context.SaveChangesAsync();

        return new FilamentDto
        {
            Id = filament.Id,
            Brand = filament.Brand,
            Material = filament.Material,
            Texture = filament.Texture,
            Color = filament.Color,
            Weight_Grams = filament.Weight_Grams,
            Cost = filament.Cost,
            CanDelete = !await _context.ProjectFilaments
                .AnyAsync(x => x.Filament_ID == filament.Id)
        };
    }

    public async Task<bool> DeleteFilamentAsync(int id)
    {
        var filament = await _context.Filaments.FindAsync(id);

        if (filament == null)
            return false;

        var isUsed = await _context.ProjectFilaments
            .AnyAsync(pf => pf.Filament_ID == id);

        if (isUsed)
        {
            throw new InvalidOperationException(
                "This filament cannot be deleted because it is used by a project.");
        }

        _context.Filaments.Remove(filament);

        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<Filament?> FindByLegacyIdAsync(int legacyId)
    {
        return await _context.Filaments.FirstOrDefaultAsync(f => f.Legacy_Id == legacyId);
    }

}
