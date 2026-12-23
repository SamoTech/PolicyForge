// Server Component — loads all policies locally at build time (with GitHub API fallback).
import { fetchAllPolicies } from '@/lib/github';
import Dashboard from '@/components/Dashboard';

export default async function Home() {
  const policies = await fetchAllPolicies();
  return <Dashboard policies={policies} />;
}
