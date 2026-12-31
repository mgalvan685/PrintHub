using PrintHub.DTOs;
using PrintHub.Database.Models;

namespace PrintHub.Services.Interfaces;

public interface IProjectService
{
    Task<ProjectDto> CreateProjectAsync(NewProjectDto dto, int legacyId);
    Task<ProjectDto> CreateProjectAsync(NewProjectDto dto);
    Task<ProjectDto?> GetByIdAsync(int id);
    Task<List<ProjectDto>> GetAllAsync();
    Task<List<ProjectLookupDto>> GetLookupAsync();
    Task<ProjectDto?> UpdateProjectAsync(int id, UpdateProjectDto dto);
    Task<bool> DeleteProjectAsync(int id);
    Task<Project?> FindByLegacyIdAsync(int legacyId);
}
