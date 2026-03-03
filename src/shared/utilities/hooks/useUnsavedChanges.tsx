import { useEffect, useCallback, useState, useRef } from "react";
import {
    useBeforeUnload,
    useBlocker,
    BlockerFunction,
} from "react-router-dom";
import UnsavedChangesPopup from "../../components/Popups/UnsavedChangesPopup/UnsavedChanges";

interface UseUnsavedChangesOptions {
    hasUnsavedChanges: boolean;
    isFormSubmitted: boolean;
    isDraftForm?: boolean;
    customMessage?: string;
}

type ResolveFn = (proceed: boolean) => void;
export const unsavedChangesBypass = {
    enabled: false,
};
export function useUnsavedChanges({
                                      hasUnsavedChanges,
                                      isFormSubmitted,
                                      isDraftForm = false,
                                      customMessage,
                                  }: UseUnsavedChangesOptions) {
    const [showPopup, setShowPopup] = useState(false);
    const resolverRef = useRef<ResolveFn | null>(null);

    const defaultMessage =
        "You have unsaved changes in this form. Save it as <strong>Draft</strong> before leaving, otherwise your data will be lost.";
    const message = customMessage ?? defaultMessage;

    // -----------------------------
    // 1. Browser refresh / close
    // -----------------------------
    useBeforeUnload(
        useCallback(
            (e: BeforeUnloadEvent) => {
                if (
                    !unsavedChangesBypass.enabled &&
                    hasUnsavedChanges &&
                    !isFormSubmitted
                ) {
                    e.preventDefault();
                    e.returnValue = message;
                }
            },
            [hasUnsavedChanges, isFormSubmitted, message]
        )
    );

    // -----------------------------
    // 2. In-app navigation blocker
    // -----------------------------
    const blocker = useBlocker(
        useCallback<BlockerFunction>(
            ({ currentLocation, nextLocation }) =>
                !unsavedChangesBypass.enabled &&
                hasUnsavedChanges &&
                !isFormSubmitted &&
                currentLocation.pathname !== nextLocation.pathname,
            [hasUnsavedChanges, isFormSubmitted]
        )
    );

    useEffect(() => {
        if (blocker.state === "blocked") {
            setShowPopup(true);
        }
    }, [blocker.state]);

    // Reset bypass after navigation
    useEffect(() => {
        if (blocker.state === "unblocked") {
            unsavedChangesBypass.enabled = false;
        }
    }, [blocker.state]);

    // -----------------------------
    // 3. Manual trigger
    // -----------------------------
    const triggerUnsavedChangesGuard = useCallback((): Promise<boolean> => {
        if (
            unsavedChangesBypass.enabled ||
            !hasUnsavedChanges ||
            isFormSubmitted
        ) {
            return Promise.resolve(true);
        }

        setShowPopup(true);

        return new Promise<boolean>((resolve) => {
            resolverRef.current = (proceed: boolean) => {
                resolve(proceed);
                setShowPopup(false);
                resolverRef.current = null;
            };
        });
    }, [hasUnsavedChanges, isFormSubmitted]);

    // -----------------------------
    // 4. Popup actions
    // -----------------------------
    const proceed = useCallback(() => {
        resolverRef.current?.(true);
        blocker.proceed?.();
    }, [blocker.proceed]);

    const cancel = useCallback(() => {
        resolverRef.current?.(false);
        setShowPopup(false);
        blocker.reset?.();
    }, [blocker.reset]);

    const Popup = showPopup ? (
        <UnsavedChangesPopup
            isOpen
            onConfirm={proceed}
            onCancel={cancel}
            isDraft={isDraftForm}
            message={message}
        />
    ) : null;

    return {
        UnsavedChangesPopup: Popup,
        triggerUnsavedChangesGuard,
    };
}
