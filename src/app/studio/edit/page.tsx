// Path: src/app/studio/edit/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import { ProjectForm } from "../../../components/features/studio/ProjectForm";
import { getProjectById, updateProject } from "../../../lib/mock-db";
import { ProjectData } from "../../../types/project";
import { LoadingScreen } from "../../../components/ui/LoadingScreen";
import { useApi } from "../../../hooks/useApi";
import { theme } from "../../../lib/theme";
import { FeedbackState } from "../../../components/ui/FeedbackState";
import { copy } from "../../../lib/copy";

interface EditProjectPageProps {
  id: string;
  onBack: () => void;
}

export const EditProjectPage: React.FC<EditProjectPageProps> = ({ id, onBack }) => {
  const { data: project, isPending: loading, execute: fetchProject } = useApi(getProjectById);
  const { execute: saveProject } = useApi(updateProject);

  useEffect(() => {
    fetchProject(id);
    return () => {};
  }, [id, fetchProject]);

  const handleSave = async (data: ProjectData) => {
    await saveProject(id, data);
    onBack();
  };

  if (loading) {
    return <LoadingScreen fullScreen={true} message={copy.app.loading.studio} />;
  }

  if (!project) {
    return (
      <div className={`w-screen h-screen ${theme.bg.primary}`}>
        <FeedbackState
          variant="error"
          title={copy.studio.notFoundTitle}
          actionLabel={copy.studio.notFoundAction}
          onAction={onBack}
          className="h-full"
        />
      </div>
    );
  }

  return (
    <ProjectForm 
      initialData={project} 
      onSave={handleSave} 
      onBack={onBack}
    />
  );
};
