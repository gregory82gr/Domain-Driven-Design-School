namespace Nexus.Diagnostics;

/// <summary>Gives out whole cases and takes changes back. How they are stored is not the business of the model.</summary>
public interface ICaseRepository
{
    RootCauseCase? Find(string id);
    void Add(RootCauseCase newCase);

    /// <exception cref="ConcurrentChange">Somebody else has saved the same case in the meantime.</exception>
    void Save();
}

/// <summary>Two people worked on the same case, and the other one was faster. Nothing was saved.</summary>
public sealed class ConcurrentChange(string caseId)
    : Exception($"Somebody else has changed case {caseId} in the meantime. Please look at it again.");

/// <summary>For tests and for the old console: cases that live as long as the program.</summary>
public sealed class CasesInMemory : ICaseRepository
{
    private readonly Dictionary<string, RootCauseCase> _cases = [];

    public RootCauseCase? Find(string id) => _cases.GetValueOrDefault(id);
    public void Add(RootCauseCase newCase) => _cases.Add(newCase.Id, newCase);
    public void Save() { }                              // there is only one copy, so nothing can collide
}
