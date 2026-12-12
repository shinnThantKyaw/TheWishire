import { WishEditorLoading } from "../editor/wish-editor-loading";

/**
 * Route-segment streaming fallback for /dashboard/create/[id] so clicking
 * Edit never briefly falls back to the dashboard card-grid skeleton.
 */
export default function EditWishLoading() {
  return <WishEditorLoading />;
}
