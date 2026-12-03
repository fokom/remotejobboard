import { NextRequest, NextResponse } from 'next/server';
import { JobModel } from '@/lib/models/job';
import { CompanyModel } from '@/lib/models/company';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const jobId = parseInt(id, 10);

  if (isNaN(jobId)) {
    return NextResponse.json({ error: 'Invalid job ID' }, { status: 400 });
  }

  const job = await JobModel.findById(jobId);
  if (!job) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  }

  if (job.verification_status !== 'verified' || !job.publish_date) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  }

  const company = await CompanyModel.findByName(job.company);
  return NextResponse.json({ ...job, company_description: company?.description || '' });
}