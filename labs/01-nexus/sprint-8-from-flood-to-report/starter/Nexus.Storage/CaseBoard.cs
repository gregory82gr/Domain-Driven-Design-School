using Microsoft.EntityFrameworkCore;

namespace Nexus.Storage;

/// <summary>One line on the screen. It has no rules, because nobody changes anything through it.</summary>
public sealed record CaseLine(string Id, string UnitId, int Evidence, string? LeadingCause);

/// <summary>Read model: answers the question of a screen with one query and doesn't build a single case.</summary>
public sealed class CaseBoard(NexusDb db)
{
    public IReadOnlyList<CaseLine> OpenCases() =>
        [.. db.Cases.AsNoTracking()
            .Where(c => c.Verdict == null)
            .OrderBy(c => c.Id)
            .Select(c => new CaseLine(
                c.Id, c.UnitId, c.Evidence.Count,
                c.Hypotheses.Where(h => h.RejectedBecause == null).OrderByDescending(h => h.Confidence).Select(h => h.Cause).FirstOrDefault()))];
}
