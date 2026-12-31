/**
 * The page surface, layered under the content and above the character backdrop.
 *
 * Two soft signal glows give the cream a light source, and one fixed grain
 * sheet keeps large flat areas from banding. Both are theme-aware through the
 * tokens and both are `aria-hidden` decoration, so the texture never reaches the
 * accessibility tree, print, or a pointer.
 */
export function PageTexture() {
  return (
    <div aria-hidden className="page-texture">
      <span className="page-glow page-glow-a" />
      <span className="page-glow page-glow-b" />
      <span className="page-grain" />
    </div>
  );
}
