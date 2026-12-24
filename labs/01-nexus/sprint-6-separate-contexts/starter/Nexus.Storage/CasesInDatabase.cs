using Microsoft.EntityFrameworkCore;
using Nexus.Diagnostics;

namespace Nexus.Storage;

public sealed class CasesInDatabase(NexusDb db) : ICaseRepository
{
    public RootCauseCase? Find(string id) => db.Cases.Find(id);     // with its evidence, its hypotheses and its verdict

    public void Add(RootCauseCase newCase) => db.Cases.Add(newCase);

    public void Save()
    {
        try { db.SaveChanges(); }
        catch (DbUpdateConcurrencyException problem) { throw new ConcurrentChange(IdOf(problem)); }     // the version was not the one we had read
        catch (DbUpdateException problem) when (problem.Entries.Any(e => e.State == EntityState.Added && e.Entity is RootCauseCase))
        {
            throw new ConcurrentChange(IdOf(problem));                                                  // two desks opened the same id at the same moment
        }
    }

    private static string IdOf(DbUpdateException problem) =>
        problem.Entries.Select(e => e.Entity).OfType<RootCauseCase>().FirstOrDefault()?.Id ?? "(unknown)";
}
