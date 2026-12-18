using System.Collections.Generic;
using System.Windows.Media;
using ICSharpCode.AvalonEdit.Document;
using ICSharpCode.AvalonEdit.Rendering;

namespace PatchReviewer
{
	public class RenameSuggestionHighlighter : IBackgroundRenderer
	{
		public Brush FromBrush { get; set; }
		public Brush ToBrush { get; set; }

		private readonly TextView textView;
		private RenameHighlight rename;

		public RenameSuggestionHighlighter(TextView textView) {
			this.textView = textView;
		}

		public KnownLayer Layer => KnownLayer.Selection;

		public void HighlightRename(RenameHighlight rename) {
			this.rename = rename;
			textView.InvalidateLayer(Layer);
		}

		public void Draw(TextView textView, DrawingContext drawingContext) {
			if (rename == null)
				return;

			DrawWord(textView, drawingContext, rename.From, rename.FromLines, FromBrush);
			DrawWord(textView, drawingContext, rename.To, rename.ToLines, ToBrush);
		}

		private static void DrawWord(TextView textView, DrawingContext drawingContext, string word, ISet<int> lines, Brush brush) {
			var builder = new BackgroundGeometryBuilder { AlignToWholePixels = true, CornerRadius = 2 };
			foreach (var visualLine in textView.VisualLines) {
				var line = visualLine.FirstDocumentLine;
				if (!lines.Contains(line.LineNumber - 1))
					continue;

				string text = textView.Document.GetText(line);
				foreach (int start in RenameDetector.WordOffsets(text, word))
					builder.AddSegment(textView, new TextSegment { StartOffset = line.Offset + start, Length = word.Length });
			}

			if (builder.CreateGeometry() is { } geometry)
				drawingContext.DrawGeometry(brush, null, geometry);
		}
	}
}
