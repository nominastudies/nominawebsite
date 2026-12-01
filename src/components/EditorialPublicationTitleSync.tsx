"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type PublicationTitleSync = {
  title: string;
  setTitle: (title: string) => void;
};

const PublicationTitleContext = createContext<PublicationTitleSync | null>(null);

export function EditorialPublicationTitleProvider({
  initialTitle,
  children,
}: {
  initialTitle: string;
  children: ReactNode;
}) {
  const [title, setTitle] = useState(initialTitle);
  return (
    <PublicationTitleContext.Provider value={{ title, setTitle }}>
      {children}
    </PublicationTitleContext.Provider>
  );
}

export function SyncedEditorialPublicationTitle() {
  const context = useContext(PublicationTitleContext);
  if (!context) throw new Error("The publication title must be rendered inside its sync provider.");
  return <h1>{context.title}</h1>;
}

export function useEditorialPublicationTitleSync() {
  return useContext(PublicationTitleContext);
}
