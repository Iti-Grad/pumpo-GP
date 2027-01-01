import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useLanguage } from '../context/LanguageContext';
import { deleteDraftService, fetchPlansService, publishPlanService, saveDraftService, withdrawPlanService } from '../services/plans.service';

/**
 * Everything about editing one client's plan. Give the component that uses it `key={client._id}`,
 * so one client's plan can never appear under another client's name.
 * Leaving the page saves unfinished work as a draft, which clients never see.
 */
export default function usePlanEditor(type, clientId, { fromPlan, toPlan }) {
  const { t } = useLanguage();
  const [form, setForm] = useState(null); // null while loading
  const [draft, setDraft] = useState(null);
  const [active, setActive] = useState(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const { docs } = await fetchPlansService(type, { userId: clientId });
      const find = (status) => docs.find((p) => p.status === status) ?? null;
      setDraft(find('draft'));
      setActive(find('active'));
      setForm(fromPlan(find('draft') ?? find('active')));
      setIsDirty(false);
    } catch {
      setLoadFailed(true);
    }
  }, [type, clientId, fromPlan]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set when the answer arrives
  useEffect(() => { load(); }, [load]);

  const send = useCallback(
    (content) => saveDraftService(type, { customerId: clientId, ...toPlan(content), title: content.title.trim() || t(`plans.default_title_${type}`) }),
    [type, clientId, toPlan, t]
  );

  const latest = useRef({});
  useEffect(() => { latest.current = { form, isDirty, send, t }; });
  useEffect(() => () => {
    const { form: unsaved, isDirty: hasWork, send: save, t: translate } = latest.current;
    if (hasWork) save(unsaved).then(() => toast.success(translate('plans.draft_kept')), () => toast.error(translate('plans.save_failed')));
  }, []);
  useEffect(() => {
    if (!isDirty) return undefined;
    const warn = (e) => e.preventDefault(); // closing the browser tab
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  /** change is an object, or a function of the current form */
  const edit = useCallback((change) => {
    setForm((f) => ({ ...f, ...(typeof change === 'function' ? change(f) : change) }));
    setIsDirty(true);
  }, []);

  const run = async (work, success, failure = 'plans.failed') => {
    setIsBusy(true);
    try {
      await work();
      toast.success(t(success));
      return true;
    } catch (err) {
      const code = err?.response?.data?.errors?.[0]?.code;
      toast.error(t({ CLIENT_NOT_ACTIVE: 'plans.client_not_active', PLAN_EMPTY: 'plans.empty_error' }[code] ?? failure));
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const saveForm = async () => {
    const saved = await send(form);
    setDraft(saved);
    if (latest.current.form === form) setIsDirty(false); // not if the coach typed more meanwhile
    return saved;
  };

  return {
    form, draft, active, isDirty, isBusy, loadFailed, edit,
    save: () => run(saveForm, 'plans.draft_saved', 'plans.save_failed'),
    publish: (weeks) => run(async () => {
      const plan = isDirty || !draft ? await saveForm() : draft;
      await publishPlanService(type, plan._id, weeks);
      await load();
    }, 'plans.published'),
    discard: () => run(async () => {
      if (draft) await deleteDraftService(type, draft._id);
      await load();
    }, 'plans.discarded'),
    withdraw: () => run(async () => {
      await withdrawPlanService(type, active._id);
      setActive(null);
      if (!draft && !isDirty) await load();
    }, 'plans.withdrawn'),
    copyFrom: (plan) => edit(fromPlan(plan)),
  };
}
