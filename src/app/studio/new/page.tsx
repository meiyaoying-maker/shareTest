// Path: src/app/studio/new/page.tsx
"use client";

import React from "react";
import { ProjectForm } from "../../../components/features/studio/ProjectForm";
import { EMPTY_PROJECT, createProject } from "../../../lib/mock-db";
import { ProjectData } from "../../../types/project";

interface NewProjectPageProps {
  onBack: () => void;
  onCreated: (newId: string) => void;
}

export const NewProjectPage: React.FC<NewProjectPageProps> = ({ onBack, onCreated }) => {
  const handleSave = async (data: ProjectData) => {
    const newProject = await createProject(data);
    onCreated(newProject.id);
  };

  return (
    <ProjectForm 
      initialData={EMPTY_PROJECT} 
      onSave={handleSave} 
      onBack={onBack}
    />
  );
};
