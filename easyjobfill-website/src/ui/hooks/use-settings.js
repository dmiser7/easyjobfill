import { useContext } from 'react';

import { SettingsContext } from 'src/ui/contexts/settings';

export const useSettings = () => useContext(SettingsContext);
