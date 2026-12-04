import { Redirect } from 'expo-router';
import { db } from '@/db/client';
import { getProfile } from '@/db/profile';
import { getActiveProgram } from '@/db/programs';
import { initialRoute } from '@/lib/routing';

export default function Index() {
  return <Redirect href={initialRoute(getProfile(db), getActiveProgram(db))} />;
}
