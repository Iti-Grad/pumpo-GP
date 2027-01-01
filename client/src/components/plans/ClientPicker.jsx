import { useEffect, useState } from 'react';
import { Autocomplete, Box, TextField, Typography } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import API from '../../services/api';
import ClientStatusChip from '../coach-dashboard/clients/ClientStatusChip';

const nameOf = (client) => client.profile?.fullName || client.username || '';

/** Searches all clients on the server, so it also works with hundreds of them. */
export default function ClientPicker({ value, onChange }) {
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [options, setOptions] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      API.get('/coach/my-customers', { params: { search, limit: 20 } })
        .then((res) => { if (!cancelled) setOptions(res.data.data.docs); })
        .catch(() => { if (!cancelled) setOptions([]); });
    }, search ? 300 : 0);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [search]);

  return (
    <Autocomplete
      value={value} options={options} size="small" sx={{ width: { xs: '100%', sm: 300 } }}
      onChange={(_, client) => client && onChange(client)}
      onInputChange={(_, text, reason) => setSearch(reason === 'input' ? text : '')}
      filterOptions={(all) => all} // the server searched already
      getOptionLabel={nameOf}
      isOptionEqualToValue={(a, b) => a._id === b._id}
      disableClearable={Boolean(value)}
      noOptionsText={t('common.empty.no_clients')}
      renderOption={({ key, ...props }, client) => (
        <Box component="li" key={client._id ?? key} {...props} sx={{ display: 'flex', gap: 1 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '0.85rem' }}>{nameOf(client)}</Typography>
            <Typography noWrap sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>{client.email}</Typography>
          </Box>
          <ClientStatusChip client={client} />
        </Box>
      )}
      renderInput={(params) => <TextField {...params} label={t('plans.client')} />}
    />
  );
}
