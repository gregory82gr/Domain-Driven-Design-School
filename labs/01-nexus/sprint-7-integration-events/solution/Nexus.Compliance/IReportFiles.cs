namespace Nexus.Compliance;

public interface IReportFiles
{
    ReportFile? Find(string incidentNumber);
    void Add(ReportFile file);
    IReadOnlyList<ReportFile> NotSubmitted();
    void Save();
}

public sealed class ReportFilesInMemory : IReportFiles
{
    private readonly Dictionary<string, ReportFile> _files = [];

    public ReportFile? Find(string incidentNumber) => _files.GetValueOrDefault(incidentNumber);
    public void Add(ReportFile file) => _files.Add(file.IncidentNumber, file);
    public IReadOnlyList<ReportFile> NotSubmitted() => [.. _files.Values.Where(f => f.SubmittedAt is null)];
    public void Save() { }
}
