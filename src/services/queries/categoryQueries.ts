import { getCategories } from "@/services/api/category";
import { useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";

const subscribeToNothing = () => () => {};

export const useGetCategories = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  // The server HTML never has categories, but the cache can hold them by the
  // time a page's Suspense boundary hydrates: Footer sits outside it and fetches
  // first. Answer like the server for that render so React sees the same tree.
  const isHydrating = useSyncExternalStore(
    subscribeToNothing,
    () => false,
    () => true
  );

  return isHydrating ? { data: undefined, isLoading: true } : { data, isLoading };
};
