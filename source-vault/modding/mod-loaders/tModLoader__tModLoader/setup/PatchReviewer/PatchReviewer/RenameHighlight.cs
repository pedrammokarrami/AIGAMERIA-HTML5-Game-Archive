using System;
using System.Collections.Generic;
using System.Linq;
using CodeChicken.DiffPatch;

namespace PatchReviewer
{
	public class RenameHighlight
	{
		public string From { get; }
		public string To { get; }

		// 0 indexed lines to mark with each word
		public ISet<int> FromLines { get; }
		public ISet<int> ToLines { get; }

		public RenameHighlight(string from, IEnumerable<int> fromLines, string to, IEnumerable<int> toLines) {
			From = from;
			To = to;
			FromLines = new HashSet<int>(fromLines);
			ToLines = new HashSet<int>(toLines);
		}
	}

	// a word is only marked where it is evidence of the rename, or where Apply will replace it.
	// Both words also occur where they mean something else entirely, and marking those makes them look involved
	public class RenameHighlights
	{
		public RenameHighlight OriginalPatch { get; }
		public RenameHighlight AppliedPatch { get; }
		public RenameHighlight BaseFile { get; }
		public RenameHighlight PatchedFile { get; }

		public RenameHighlights(Patch original, Patch applied, RenameCandidate r) {
			OriginalPatch = new RenameHighlight(r.From, DiffLines(original, d => d.op != Operation.INSERT), r.To, Enumerable.Empty<int>());
			AppliedPatch = new RenameHighlight(r.From, DiffLines(applied, d => d.op == Operation.INSERT), r.To, DiffLines(applied, d => d.op != Operation.INSERT));
			BaseFile = new RenameHighlight(r.From, [], r.To, Enumerable.Range(applied.start1, applied.length1));
			PatchedFile = new RenameHighlight(r.From, FileLines(applied, Operation.INSERT), r.To, FileLines(applied, Operation.EQUAL));
		}

		// line 0 of a patch is the header
		private static IEnumerable<int> DiffLines(Patch patch, Func<Diff, bool> match) =>
			patch.diffs.Select((d, i) => (d, line: i + 1)).Where(t => match(t.d)).Select(t => t.line);

		// deleted lines are not present in the patched file
		private static IEnumerable<int> FileLines(Patch patch, Operation op) =>
			patch.diffs.Where(d => d.op != Operation.DELETE)
				.Select((d, i) => (d, line: patch.start2 + i))
				.Where(t => t.d.op == op)
				.Select(t => t.line);
	}
}
