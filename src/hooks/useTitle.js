import { useEffect } from "react";

export const useTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | MovieDex` : "MovieDex";
  }, [title]);

  return null;
};
