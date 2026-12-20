import { useCallback, useState } from "react";
import {
  readApplications,
  writeApplications,
} from "../lib/applicationStorage";
import type {
  Application,
  ApplicationFormValues,
} from "../types/application";

interface ApplicationState {
  applications: Application[];
  error: string | null;
}

function loadInitialState(): ApplicationState {
  try {
    return { applications: readApplications(), error: null };
  } catch (error) {
    return {
      applications: [],
      error:
        error instanceof Error
          ? error.message
          : "Applications could not be loaded from this browser.",
    };
  }
}

export function useApplications() {
  const [state, setState] = useState(loadInitialState);

  const persist = useCallback((applications: Application[]): boolean => {
    try {
      writeApplications(applications);
      setState({ applications, error: null });
      return true;
    } catch (error) {
      setState((current) => ({
        ...current,
        error:
          error instanceof Error
            ? error.message
            : "Changes could not be saved to this browser.",
      }));
      return false;
    }
  }, []);

  const addApplication = useCallback(
    (values: ApplicationFormValues): boolean => {
      const now = new Date().toISOString();
      const application: Application = {
        ...values,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };

      return persist([application, ...state.applications]);
    },
    [persist, state.applications],
  );

  const updateApplication = useCallback(
    (id: string, values: ApplicationFormValues): boolean => {
      const applications = state.applications.map((application) =>
        application.id === id
          ? { ...application, ...values, updatedAt: new Date().toISOString() }
          : application,
      );

      return persist(applications);
    },
    [persist, state.applications],
  );

  const deleteApplication = useCallback(
    (id: string): boolean =>
      persist(
        state.applications.filter((application) => application.id !== id),
      ),
    [persist, state.applications],
  );

  return {
    applications: state.applications,
    error: state.error,
    addApplication,
    updateApplication,
    deleteApplication,
  };
}
