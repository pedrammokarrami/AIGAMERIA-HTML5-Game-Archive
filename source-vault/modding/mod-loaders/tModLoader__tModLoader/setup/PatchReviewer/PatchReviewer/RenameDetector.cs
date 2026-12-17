using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using CodeChicken.DiffPatch;

namespace PatchReviewer
{
	public class RenameCandidate
	{
		public string From { get; }
		public string To { get; }
		public int ContextCount { get; }
		public int InsertCount { get; }

		public RenameCandidate(string from, string to, int contextCount, int insertCount) {
			From = from;
			To = to;
			ContextCount = contextCount;
			InsertCount = insertCount;
		}

		public string CountLabel => $"\u00d7{InsertCount}";

		public string ToolTip =>
			$"'{From}' became '{To}' {ContextCount} time{(ContextCount == 1 ? "" : "s")} in the context lines.\n" +
			$"{InsertCount} occurrence{(InsertCount == 1 ? "" : "s")} in added lines.";
	}

	public static class RenameDetector
	{
		private static readonly CharRepresenter tokenizer = new CharRepresenter();

		private static bool IsIdentifier(string word) => char.IsLetter(word[0]) || word[0] == '_';

		public static List<RenameCandidate> Detect(Patch original, Patch applied) {
			var differ = new LineMatchedDiffer();
			int[] match = differ.Match(original.ContextLines.ToList(), applied.ContextLines.ToList());

			var charRep = differ.charRep;
			var matcher = new PatienceMatch();

			var contextCounts = new Dictionary<(string from, string to), int>();
			var unchanged = new HashSet<string>();
			for (int i = 0; i < match.Length; i++) {
				int j = match[i];
				if (j < 0)
					continue;

				var wm1 = differ.WordModeLines1[i];
				var wm2 = differ.WordModeLines2[j];
				int[] wordMatch = matcher.Match(wm1, wm2, charRep.MaxWordChar);

				// exclude matched words
				for (int k = 0; k < wordMatch.Length; k++) {
					if (wordMatch[k] < 0)
						continue;

					string word = charRep.GetWord(wm1[k]);
					if (IsIdentifier(word))
						unchanged.Add(word);
				}

				// identifiers in corresponding positions of an unmatched range are a rename
				foreach (var (r1, r2) in LineMatching.UnmatchedRanges(wordMatch, wm2.Length)) {
					if (r1.length != r2.length)
						continue;

					for (int k = 0; k < r1.length; k++) {
						string from = charRep.GetWord(wm1[r1.start + k]);
						string to = charRep.GetWord(wm2[r2.start + k]);
						if (!IsIdentifier(from) || !IsIdentifier(to))
							continue;

						// patience matcher can leave equal words unmatched when they repeat on the line
						if (from == to) {
							unchanged.Add(from);
						}
						else {
							contextCounts.TryGetValue((from, to), out int n);
							contextCounts[(from, to)] = n + 1;
						}
					}
				}
			}

			if (contextCounts.Count == 0)
				return [];

			// count occurrences in added lines
			var insertCounts = new Dictionary<string, int>();
			foreach (var diff in applied.diffs) {
				if (diff.op != Operation.INSERT)
					continue;

				foreach (var r in tokenizer.EnumerateWords(diff.text)) {
					string word = diff.text[r];
					insertCounts.TryGetValue(word, out int n);
					insertCounts[word] = n + 1;
				}
			}

			return contextCounts
				.Where(kv => !unchanged.Contains(kv.Key.from)) // all instances of the word must have a replacement
				.Where(kv => insertCounts.ContainsKey(kv.Key.from)) // the replacement must be relevant to the added lines
				.Select(kv => new RenameCandidate(kv.Key.from, kv.Key.to, kv.Value, insertCounts[kv.Key.from]))
				.OrderByDescending(r => r.InsertCount)
				.ThenBy(r => r.From, StringComparer.Ordinal)
				.ThenBy(r => r.To, StringComparer.Ordinal)
				.ToList();
		}

		public static Patch Apply(Patch patch, string from, string to) {
			var p = new Patch(patch);
			foreach (var diff in p.diffs)
				if (diff.op == Operation.INSERT)
					diff.text = ReplaceWord(diff.text, from, to);

			return p;
		}

		public static IEnumerable<int> WordOffsets(string line, string word) {
			foreach (var r in tokenizer.EnumerateWords(line))
				if (line[r] == word)
					yield return r.Start.Value;
		}

		private static string ReplaceWord(string line, string from, string to) {
			var sb = new StringBuilder();
			int pos = 0;
			foreach (int start in WordOffsets(line, from)) {
				sb.Append(line[pos..start]).Append(to);
				pos = start + from.Length;
			}

			return sb.Append(line[pos..]).ToString();
		}
	}
}
