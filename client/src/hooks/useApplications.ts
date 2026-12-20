
import { useCallback, useEffect, useState } from "react";
import * as applicationApi from "../lib/applicationApi";
import type {
  Application,
  ApplicationFormValues,
} from "../types/application";

export function useApplications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!applicationApi.getAuthToken()) {
      setApplications([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      setApplications(await applicationApi.listApplications());
      setError(null);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Applications could not be loaded.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const replaceApplications = useCallback((next: Application[]) => {
    setApplications(next);
  }, []);

  useEffect(() => {
    if (!applicationApi.getAuthToken()) {
      setIsLoading(false);
      return;
    }

    void refresh();
  }, [refresh]);

  const mutate = useCallback(
    async <T,>(
      operation: () => Promise<T>,
      reconcile: (result: T) => void,
      successMessage: string,
    ): Promise<boolean> => {
      setIsSaving(true);
      setError(null);
      setSuccess(null);

      try {
        const result = await operation();
        reconcile(result);
        setSuccess(successMessage);
        return true;
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "The change could not be saved.",
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [],
  );

  const addApplication = useCallback(
    async (values: ApplicationFormValues): Promise<boolean> =>
      mutate(
        () => applicationApi.createApplication(values),
        (application) =>
          setApplications((current) => [application, ...current]),
        "Application added.",
      ),
    [mutate],
  );

  const updateApplication = useCallback(
    async (
      id: string,
      values: ApplicationFormValues,
    ): Promise<boolean> =>
      mutate(
        () => applicationApi.updateApplication(id, values),
        (updated) =>
          setApplications((current) =>
            current.map((application) =>
              application.id === id ? updated : application,
            ),
          ),
        "Application updated.",
      ),
    [mutate],
  );

  const deleteApplication = useCallback(
    async (id: string): Promise<boolean> =>
      mutate(
        () => applicationApi.deleteApplication(id),
        () =>
          setApplications((current) =>
            current.filter((application) => application.id !== id),
          ),
        "Application deleted.",
      ),
    [mutate],
  );

  return {
    applications,
    error,
    success,
    isLoading,
    isSaving,
    refresh,
    replaceApplications,
    addApplication,
    updateApplication,
    deleteApplication,
  };
}
