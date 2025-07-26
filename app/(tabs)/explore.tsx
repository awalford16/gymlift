
import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';

export default function ExploreTab() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/progress');
  }, []);

  return null;
}
