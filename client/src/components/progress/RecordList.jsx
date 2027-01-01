import { useState } from 'react';
import { Pagination, Typography } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import useFetched from '../../hooks/useFetched';
import { fetchRecordsService } from '../../services/clientProgress.service';
import Card, { LoadError } from './Card';

/** One kind of records of a client in the chosen days, page by page. Give it a key with the days, so it starts at page 1. */
export default function RecordList({ title, path, clientId, range, limit = 10, emptyText, action, children }) {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const { data, isLoading, failed, retry } = useFetched(
    `${path}|${clientId}|${range.from}|${range.to}|${page}`,
    () => fetchRecordsService(path, clientId, range, page, limit),
  );
  return (
    <Card title={data ? `${title} (${data.totalDocs})` : title} isLoading={isLoading} action={action}>
      {failed && <LoadError onRetry={retry} />}
      {!data && isLoading && <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>{t('progress.loading')}</Typography>}
      {data && (data.docs.length ? children(data.docs) : <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem', py: 2 }}>{emptyText}</Typography>)}
      {data?.totalPages > 1 && <Pagination count={data.totalPages} page={page} onChange={(_, next) => setPage(next)} size="small" dir="ltr" sx={{ mt: 2, display: 'flex', justifyContent: 'center' }} />}
    </Card>
  );
}
