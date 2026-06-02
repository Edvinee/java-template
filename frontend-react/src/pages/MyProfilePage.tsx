import React, { useEffect, useState } from 'react';
import { getMyProfile, Employee } from '../api/employeeApi';
import LoadingSpinner from '../components/LoadingSpinner';

const Field: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</dt>
    <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2">{value || '—'}</dd>
  </div>
);

const MyProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    getMyProfile()
      .then((r) => setProfile(r.data))
      .catch(() => setError('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading profile…" />;

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">👤 My Profile</h1>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm mb-6">{error}</div>
      )}

      {profile && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-full bg-primary-600 flex items-center justify-center text-white text-xl font-bold">
                {profile.firstName[0]}{profile.lastName[0]}
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{profile.firstName} {profile.lastName}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">{profile.position} · {profile.department}</p>
              </div>
              <span className={`ml-auto inline-block px-3 py-1 rounded-full text-xs font-semibold ${profile.status === 'ACTIVE' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                {profile.status}
              </span>
            </div>
          </div>
          <div className="px-6 py-2">
            <h3 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider pt-4 pb-2">Personal Information</h3>
            <dl className="divide-y divide-gray-100 dark:divide-gray-700">
              <Field label="Full Name"     value={`${profile.firstName} ${profile.lastName}`} />
              <Field label="Email"         value={profile.email} />
              <Field label="Mobile"        value={profile.mobile} />
              <Field label="District"      value={profile.district} />
              <Field label="Date of Birth" value={profile.dateOfBirth} />
            </dl>
            <h3 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider pt-6 pb-2">Employment Details</h3>
            <dl className="divide-y divide-gray-100 dark:divide-gray-700">
              <Field label="Employee ID"  value={profile.employeeId} />
              <Field label="Department"   value={profile.department} />
              <Field label="Position"     value={profile.position} />
              <Field label="Base Salary"  value={`${profile.baseSalary.toLocaleString()} RWF`} />
              <Field label="Joining Date" value={profile.joiningDate} />
            </dl>
          </div>
        </div>
      )}
    </main>
  );
};

export default MyProfilePage;
