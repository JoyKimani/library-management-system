import { createContext, useContext, useEffect, useMemo, useReducer } from "react";

const STORAGE_KEY = "readingList";
const ReadingListContext = createContext(null);

function restoreReadingList() {
  try {
    const savedList = window.localStorage.getItem(STORAGE_KEY);
    if (!savedList) return [];

    const parsedList = JSON.parse(savedList);
    return Array.isArray(parsedList)
      ? parsedList.filter((book) => book && (typeof book.id === "number" || typeof book.id === "string"))
      : [];
  } catch (error) {
    console.error("Could not restore the reading list from local storage.", error);
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case "ADD_BOOK":
      if (!action.book || (typeof action.book.id !== "number" && typeof action.book.id !== "string")) {
        return state;
      }
      return state.some((book) => String(book.id) === String(action.book.id))
        ? state
        : [...state, action.book];
    case "REMOVE_BOOK":
      return state.filter((book) => String(book.id) !== String(action.id));
    case "CLEAR_LIST":
      return [];
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(readingListReducer, undefined, restoreReadingList);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
    } catch (error) {
      console.error("Could not persist the reading list to local storage.", error);
    }
  }, [readingList]);

  const value = useMemo(
    () => ({
      readingList,
      addBook: (book) => dispatch({ type: "ADD_BOOK", book }),
      removeBook: (id) => dispatch({ type: "REMOVE_BOOK", id }),
      clearList: () => dispatch({ type: "CLEAR_LIST" }),
    }),
    [readingList],
  );

  return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>;
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error("useReadingList must be used within a ReadingListProvider.");
  }
  return context;
}
