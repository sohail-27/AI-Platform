import { useQuery, useMutation } from "convex/react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

// Strip Convex's verbose error prefix, keep just the readable message
const getCleanMessage = (err) => {
    const msg = err?.message || "Something went wrong";
    const match = msg.match(/Uncaught Error: (.+?)(?:\s+at handler|\s+at \(|$)/s);
    if (match) return match[1].trim();
    const parts = msg.split("Error: ");
    return parts[parts.length - 1].split(" at ")[0].trim() || msg;
};

export const useConvexQuery = (query, ...args) => {
    const result = useQuery(query, ...args);
    const [data, setData] = useState(undefined);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // Use effect to handle the state changes based on the query result
    useEffect(() => {
        if (result === undefined) {
            setIsLoading(true);
        } else {
            try {
                setData(result);
                setError(null);
            } catch (err) {
                setError(err);
                toast.error(getCleanMessage(err));
            } finally {
                setIsLoading(false);
            }
        }
    }, [result]);

    return {
        data,
        isLoading,
        error,
    };
};

export const useConvexMutation = (mutation) => {
    const mutationFn = useMutation(mutation);
    const [data, setData] = useState(undefined);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const mutate = async (...args) => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await mutationFn(...args);
            setData(response);
            return response;
        } catch (err) {
            setError(err);
            toast.error(getCleanMessage(err));
        } finally {
            setIsLoading(false);
        }
    };

    return { mutate, data, isLoading, error };
};