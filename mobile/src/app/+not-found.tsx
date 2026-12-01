import { Redirect } from "expo-router";

/** Unknown links (old bookmarks, the web preview's start URL) go to the search screen. */
export default function NotFound() {
  return <Redirect href="/" />;
}
