import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'src/ui/hooks/use-router';
import toast from 'react-hot-toast';
import ArrowDownIcon from '@untitled-ui/icons-react/build/esm/ArrowDown';
import ArrowUpIcon from '@untitled-ui/icons-react/build/esm/ArrowUp';
import PlusIcon from '@untitled-ui/icons-react/build/esm/Plus';
import Trash01Icon from '@untitled-ui/icons-react/build/esm/Trash01';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Checkbox from '@mui/material/Checkbox';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import LinearProgress from '@mui/material/LinearProgress';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import { RestApiConstants } from 'src/rest-api/new';
import {
  APP_SETTING_IDS,
  fetchAppSetting,
  saveAppSetting,
  uploadAppSettingFile,
} from 'src/rest-api/new/app-settings-api';
import {
  DEFAULT_CANDIDATE_STATUSES,
  DEFAULT_SIDE_MENU_ITEMS,
  SIDE_MENU_AUDIENCE_OPTIONS,
  SIDE_MENU_ICON_OPTIONS,
  makeStatusKey,
} from 'src/constants/default-app-settings';
import { Seo } from 'src/ui/components/seo';
import { Layout as DashboardLayout } from 'src/ui/layouts/dashboard';
import { paths } from 'src/paths';

const newId = () => `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const move = (list, index, delta) => {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
};

const RowButtons = ({ index, count, onMove, onDelete, deleteLabel }) => (
  <Stack direction="row" spacing={0.5} alignItems="center">
    <Tooltip title="Move up">
      <span>
        <IconButton size="small" disabled={index === 0} onClick={() => onMove(index, -1)}>
          <SvgIcon fontSize="small"><ArrowUpIcon /></SvgIcon>
        </IconButton>
      </span>
    </Tooltip>
    <Tooltip title="Move down">
      <span>
        <IconButton size="small" disabled={index === count - 1} onClick={() => onMove(index, 1)}>
          <SvgIcon fontSize="small"><ArrowDownIcon /></SvgIcon>
        </IconButton>
      </span>
    </Tooltip>
    <Tooltip title={deleteLabel}>
      <IconButton size="small" color="error" onClick={() => onDelete(index)}>
        <SvgIcon fontSize="small"><Trash01Icon /></SvgIcon>
      </IconButton>
    </Tooltip>
  </Stack>
);

const formatSize = (bytes) =>
  bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

const VIDEO_EXTENSIONS = ['mp4', 'mov', 'm4v', 'webm'];

const SideMenuEditor = ({ adminKey }) => {
  const [items, setItems] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploads, setUploads] = useState({}); // item id -> percent while uploading

  const handleUpload = async (index, file) => {
    if (!file) return;
    const item = items[index];
    const id = item.id || String(index);
    if (file.size > 1024 * 1024 * 1024) {
      toast.error('The file is larger than 1 GB.');
      return;
    }
    setUploads((prev) => ({ ...prev, [id]: 0 }));
    try {
      const result = await uploadAppSettingFile(file, adminKey, (pct) =>
        setUploads((prev) => ({ ...prev, [id]: pct }))
      );
      const ext = (result.fileName.split('.').pop() || '').toLowerCase();
      setItems((prev) =>
        prev.map((it, i) =>
          i === index
            ? {
                ...it,
                source: 'file',
                url: result.url,
                fileName: result.fileName,
                sizeBytes: result.sizeBytes,
                title: it.title || result.fileName.replace(/\.[^.]+$/, ''),
                icon: VIDEO_EXTENSIONS.includes(ext) ? 'video' : it.icon === 'link' ? 'file' : it.icon,
              }
            : it
        )
      );
      toast.success('File uploaded. Click "Save side menu" to publish it.');
    } catch (e) {
      toast.error(e.message || 'Upload failed.');
    } finally {
      setUploads((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    }
  };

  useEffect(() => {
    fetchAppSetting(APP_SETTING_IDS.SIDE_MENU, { force: true })
      .then((saved) => setItems(saved || DEFAULT_SIDE_MENU_ITEMS.map((i) => ({ ...i }))))
      .catch(() => {
        toast.error('Could not load the saved menu. Showing the defaults.');
        setItems(DEFAULT_SIDE_MENU_ITEMS.map((i) => ({ ...i })));
      });
  }, []);

  if (!items) return <Typography>Loading…</Typography>;

  const update = (index, changes) =>
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...changes } : item)));

  const toggleAudience = (index, key) => {
    const current = items[index].audiences || [];
    update(index, {
      audiences: current.includes(key) ? current.filter((k) => k !== key) : [...current, key],
    });
  };

  const handleSave = async () => {
    const cleaned = items.map((i) => ({ ...i, title: (i.title || '').trim(), url: (i.url || '').trim() }));
    if (Object.keys(uploads).length > 0) {
      toast.error('Please wait for the upload to finish.');
      return;
    }
    const bad = cleaned.find((i) => !i.title || !i.url);
    if (bad) {
      toast.error(
        bad.source === 'file'
          ? `"${bad.title || 'New item'}": upload a file first.`
          : 'Every menu item needs a title and a link.'
      );
      return;
    }
    const badUrl = cleaned.find((i) => !/^https:\/\//i.test(i.url) && !i.url.startsWith('/'));
    if (badUrl) {
      toast.error(`"${badUrl.title}": the link must start with https:// or /`);
      return;
    }
    const noAudience = cleaned.find((i) => !i.audiences || i.audiences.length === 0);
    if (noAudience) {
      toast.error(`"${noAudience.title}": choose at least one group who can see it.`);
      return;
    }
    setSaving(true);
    try {
      const saved = await saveAppSetting(APP_SETTING_IDS.SIDE_MENU, cleaned, adminKey);
      setItems(saved);
      toast.success('Side menu saved. Users see it the next time they load the dashboard.');
    } catch (e) {
      toast.error(e.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack spacing={3}>
      <Typography color="text.secondary" variant="body2">
        These are the items in the <b>Resources</b> section of the side menu, such as the Getting
        Started video and the W9 form. Each item can be a link or a document or video you upload.
        Choose who sees it, reorder or delete items. They open in a new tab.
      </Typography>
      {items.map((item, index) => (
        <Card key={item.id || index} variant="outlined">
          <CardContent>
            <Stack spacing={2}>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
                <TextField
                  label="Title"
                  value={item.title || ''}
                  onChange={(e) => update(index, { title: e.target.value })}
                  sx={{ flex: 1 }}
                  inputProps={{ maxLength: 60 }}
                />
                <TextField
                  select
                  label="Icon"
                  value={item.icon || 'link'}
                  onChange={(e) => update(index, { icon: e.target.value })}
                  sx={{ width: 160 }}
                >
                  {SIDE_MENU_ICON_OPTIONS.map((o) => (
                    <MenuItem key={o.key} value={o.key}>{o.label}</MenuItem>
                  ))}
                </TextField>
                <RowButtons
                  index={index}
                  count={items.length}
                  onMove={(i, d) => setItems((prev) => move(prev, i, d))}
                  onDelete={(i) => setItems((prev) => prev.filter((_, j) => j !== i))}
                  deleteLabel="Delete this link"
                />
              </Stack>
              <ToggleButtonGroup
                exclusive
                size="small"
                value={item.source === 'file' ? 'file' : 'link'}
                onChange={(e, value) => {
                  if (!value || value === (item.source === 'file' ? 'file' : 'link')) return;
                  update(index, { source: value, url: '', fileName: undefined, sizeBytes: undefined });
                }}
              >
                <ToggleButton value="link">Link</ToggleButton>
                <ToggleButton value="file">Upload a document or video</ToggleButton>
              </ToggleButtonGroup>
              {item.source === 'file' ? (
                <Stack spacing={1}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    alignItems={{ sm: 'center' }}
                  >
                    <Button
                      component="label"
                      variant="outlined"
                      disabled={typeof uploads[item.id || String(index)] !== 'undefined'}
                    >
                      {item.url ? 'Replace file' : 'Choose file'}
                      <input
                        hidden
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.rtf,.png,.jpg,.jpeg,.gif,.webp,.mp4,.mov,.m4v,.webm,.mp3,.m4a,.wav"
                        onChange={(e) => {
                          handleUpload(index, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </Button>
                    <Typography
                      variant="body2"
                      color={item.url ? 'text.primary' : 'text.secondary'}
                    >
                      {item.url ? (
                        <>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {item.fileName || item.url}
                          </a>
                          {item.sizeBytes ? ` (${formatSize(item.sizeBytes)})` : ''}
                        </>
                      ) : (
                        'Documents, images or videos up to 1 GB.'
                      )}
                    </Typography>
                  </Stack>
                  {typeof uploads[item.id || String(index)] !== 'undefined' && (
                    <Stack spacing={0.5}>
                      <LinearProgress
                        variant="determinate"
                        value={uploads[item.id || String(index)]}
                      />
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Uploading… {uploads[item.id || String(index)]}%
                      </Typography>
                    </Stack>
                  )}
                </Stack>
              ) : (
                <TextField
                  label="Link (https://… or a page/file on this site, like /documents/file.docx)"
                  value={item.url || ''}
                  onChange={(e) => update(index, { url: e.target.value })}
                  fullWidth
                  inputProps={{ maxLength: 1000 }}
                />
              )}
              <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                <Typography variant="body2" color="text.secondary">Shown to:</Typography>
                {SIDE_MENU_AUDIENCE_OPTIONS.map((o) => (
                  <FormControlLabel
                    key={o.key}
                    control={
                      <Checkbox
                        checked={(item.audiences || []).includes(o.key)}
                        onChange={() => toggleAudience(index, o.key)}
                      />
                    }
                    label={o.label}
                  />
                ))}
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      ))}
      <Stack direction="row" spacing={2}>
        <Button
          variant="outlined"
          startIcon={<SvgIcon><PlusIcon /></SvgIcon>}
          onClick={() =>
            setItems((prev) => [
              ...prev,
              { id: newId(), title: '', url: '', icon: 'link', audiences: ['recruiter'] },
            ])
          }
        >
          Add link
        </Button>
        <Box sx={{ flexGrow: 1 }} />
        <Button variant="contained" disabled={saving} onClick={handleSave}>
          {saving ? 'Saving…' : 'Save side menu'}
        </Button>
      </Stack>
    </Stack>
  );
};

const CandidateStatusEditor = ({ adminKey }) => {
  const [items, setItems] = useState(null);
  const [newLabel, setNewLabel] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchAppSetting(APP_SETTING_IDS.CANDIDATE_STATUSES, { force: true })
      .then((saved) => setItems(saved || DEFAULT_CANDIDATE_STATUSES.map((i) => ({ ...i }))))
      .catch(() => {
        toast.error('Could not load the saved statuses. Showing the defaults.');
        setItems(DEFAULT_CANDIDATE_STATUSES.map((i) => ({ ...i })));
      });
  }, []);

  if (!items) return <Typography>Loading…</Typography>;

  const update = (index, changes) =>
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...changes } : item)));

  const handleAdd = () => {
    const label = newLabel.trim();
    const key = makeStatusKey(label);
    if (!key) {
      toast.error('Type a status name using letters.');
      return;
    }
    if (items.some((i) => i.key === key)) {
      toast.error('That status already exists. If it is hidden, untick "Hidden" to bring it back.');
      return;
    }
    setItems((prev) => [...prev, { key, label }]);
    setNewLabel('');
  };

  const handleSave = async () => {
    const cleaned = items.map((i) => ({ ...i, label: (i.label || '').trim() }));
    if (cleaned.some((i) => !i.label)) {
      toast.error('Every status needs a name.');
      return;
    }
    if (!cleaned.some((i) => !i.hidden)) {
      toast.error('Keep at least one status that can be chosen.');
      return;
    }
    setSaving(true);
    try {
      const saved = await saveAppSetting(APP_SETTING_IDS.CANDIDATE_STATUSES, cleaned, adminKey);
      setItems(saved);
      toast.success('Candidate statuses saved.');
    } catch (e) {
      toast.error(e.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack spacing={3}>
      <Typography color="text.secondary" variant="body2">
        These are the choices in the candidate <b>Status</b> menu. You can rename, reorder, add or
        remove them. Removing a status takes it out of the menu; candidates who already have it keep
        it. Tick <b>Hidden</b> instead if you might want it back later.
      </Typography>
      <Card variant="outlined">
        {items.map((item, index) => (
          <Box key={item.key}>
            {index > 0 && <Divider />}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} sx={{ p: 2 }}>
              <TextField
                size="small"
                label="Name"
                value={item.label || ''}
                onChange={(e) => update(index, { label: e.target.value })}
                sx={{ flex: 1 }}
                inputProps={{ maxLength: 80 }}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={!!item.hidden}
                    onChange={(e) => update(index, { hidden: e.target.checked })}
                  />
                }
                label="Hidden"
              />
              <RowButtons
                index={index}
                count={items.length}
                onMove={(i, d) => setItems((prev) => move(prev, i, d))}
                onDelete={(i) => setItems((prev) => prev.filter((_, j) => j !== i))}
                deleteLabel="Remove this status"
              />
            </Stack>
          </Box>
        ))}
      </Card>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          size="small"
          label="New status name"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAdd();
          }}
          sx={{ flex: 1 }}
          inputProps={{ maxLength: 80 }}
        />
        <Button variant="outlined" startIcon={<SvgIcon><PlusIcon /></SvgIcon>} onClick={handleAdd}>
          Add status
        </Button>
        <Box sx={{ flexGrow: 1 }} />
        <Button variant="contained" disabled={saving} onClick={handleSave}>
          {saving ? 'Saving…' : 'Save statuses'}
        </Button>
      </Stack>
    </Stack>
  );
};

const Page = () => {
  const router = useRouter();
  const [tab, setTab] = useState('menu');
  const logInUser = useSelector(
    (state) => state.ejfRequestData?.[RestApiConstants.RequestUris.LOG_IN_USER]
  );
  const user = logInUser?.user;
  const adminKey = user?.adminAuthenticationKey;
  const isAdmin = user?.accountType === 'admin' || typeof adminKey !== 'undefined';

  useEffect(() => {
    if (logInUser && !isAdmin) {
      router.replace(paths.dashboard.index);
    }
  }, [logInUser, isAdmin, router]);

  if (!isAdmin) return null;

  return (
    <>
      <Seo title="Dashboard: Site Settings" />
      <Box component="main" sx={{ flexGrow: 1, py: 8 }}>
        <Container maxWidth="lg">
          <Stack spacing={3}>
            <Typography variant="h4">Site Settings</Typography>
            {!adminKey && (
              <Alert severity="warning">
                Your admin key is missing, so saving will fail. Log out and log back in as admin.
              </Alert>
            )}
            <Card>
              <CardHeader
                sx={{ pb: 0 }}
                title={
                  <Tabs value={tab} onChange={(e, v) => setTab(v)}>
                    <Tab value="menu" label="Side menu links" />
                    <Tab value="statuses" label="Candidate statuses" />
                  </Tabs>
                }
              />
              <CardContent>
                {tab === 'menu' ? (
                  <SideMenuEditor adminKey={adminKey} />
                ) : (
                  <CandidateStatusEditor adminKey={adminKey} />
                )}
              </CardContent>
            </Card>
          </Stack>
        </Container>
      </Box>
    </>
  );
};

Page.getLayout = (page) => <DashboardLayout>{page}</DashboardLayout>;

export default Page;
