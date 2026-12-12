/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useQuery } from '@tanstack/react-query';
import { getMarkTasterStatus } from '../api/createdPages';
import { useAuth } from '../store/authStore';

// Where the signed-in person stands with chatting to Mark: Premium (unlimited) or on the free taster.
export const useMarkTaster = () => {
  const { isAuthenticated } = useAuth();

  const query = useQuery({
    queryKey: ['mark-taster'],
    queryFn: getMarkTasterStatus,
    enabled: isAuthenticated,
    staleTime: 15_000,
  });

  return {
    status: query.data ?? null,
    isLoading: isAuthenticated && query.isLoading,
    refetch: query.refetch,
  };
};
