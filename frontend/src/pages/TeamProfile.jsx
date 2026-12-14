import { Link } from 'react-router-dom'

import BrandLogo from '../components/BrandLogo'
import PageHeader from '../components/PageHeader'

const TEAM_MEMBERS = Object.freeze([
  {
    id: 1,
    name: 'Fagian Anmila Syamsir',
    initials: 'FA',
    badge: 'Anggota 01',
    accent: 'bg-main text-secondary',
  },
  {
    id: 2,
    name: 'Muhammad Faiz Fadlurrohman Bastomi',
    initials: 'MF',
    badge: 'Anggota 02',
    accent: 'bg-emerald-900 text-secondary',
  },
  {
    id: 3,
    name: 'Gillbrian',
    initials: 'GB',
    badge: 'Anggota 03',
    accent: 'bg-main-dark text-secondary',
  },
])

export default function TeamProfile() {
  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title="Profil Anggota Tim"
        description="Halaman khusus untuk menampilkan daftar anggota tim pengembang LibraCloud."
        actions={
          <Link
            to="/"
            className="inline-flex min-h-11 items-center rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-main hover:bg-stone-100 active:bg-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
          >
            Kembali ke Dashboard
          </Link>
        }
      />

      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <BrandLogo variant="tile" size={44} />
            <div>
              <h3 className="font-heading text-lg font-bold text-main">Tim LibraCloud</h3>
              <p className="text-sm text-slate-600">
                Data profil di halaman ini bersifat statis dan permanen.
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center rounded-full border border-main/20 bg-secondary px-3 py-1 text-xs font-semibold text-main">
            {TEAM_MEMBERS.length} Anggota Tim
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {TEAM_MEMBERS.map((member) => (
          <article
            key={member.id}
            className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-heading text-lg font-bold shadow-xs ${member.accent}`}
                  aria-hidden="true"
                >
                  {member.initials}
                </div>
                <span className="rounded-full border border-stone-200 bg-secondary px-2.5 py-1 text-xs font-semibold text-main">
                  {member.badge}
                </span>
              </div>

              <h3 className="mt-5 font-heading text-lg font-bold leading-snug text-slate-900">
                {member.name}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">Tim Pengembang LibraCloud</p>
            </div>

            <div className="mt-6 border-t border-stone-100 pt-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-main">
                <span className="h-2 w-2 rounded-full bg-main" aria-hidden="true" />
                Profil Statis
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

