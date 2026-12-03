import { Company } from '@/services/job-service';

interface CompanyCardProps {
  company: Company;
}

export default function CompanyCard({ company }: CompanyCardProps) {
  return (
    <article className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow h-full">
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-bold text-gray-900">{company.name}</h3>
      </div>
      {company.description && (
        <p className="text-gray-600 mb-3 line-clamp-3">
          {company.description}
        </p>
      )}
      <div className="flex items-center gap-4 text-sm text-gray-500">
        <span>📅 Added: {new Date(company.created_at).toLocaleDateString()}</span>
      </div>
    </article>
  );
}