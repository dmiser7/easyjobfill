// Remove if react-quill is not used
import 'react-quill/dist/quill.snow.css';
// Remove if react-draft-wysiwyg is not used
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css';
// Remove if simplebar is not used
import 'simplebar-react/dist/simplebar.min.css';
// Remove if mapbox is not used
import 'mapbox-gl/dist/mapbox-gl.css';
import Head from 'next/head';
import { useEffect } from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { CacheProvider } from '@emotion/react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import 'src/ui/global.css';
// Remove if locales are not used
import 'src/ui/locales/i18n';

// Components:
import 'src/ui/components/quill-editor.scss';

import { RTL } from 'src/ui/components/rtl';
import { SplashScreen } from 'src/ui/components/splash-screen';
import { SettingsButton } from 'src/ui/components/settings/settings-button';
import { SettingsDrawer } from 'src/ui/components/settings/settings-drawer';
import { Toaster } from 'src/ui/components/toaster';
import { gtmConfig } from 'src/config';
import { SettingsConsumer, SettingsProvider } from 'src/ui/contexts/settings';
import { useAnalytics } from 'src/ui/hooks/use-analytics';
import { captureAttribution } from 'src/utils/new/signup-attribution';
import { useNprogress } from 'src/ui/hooks/use-nprogress';
// import { store } from 'src/database/old';
import ReduxStore from 'src/database/new/redux-store';
import { reduxStorePersistor } from 'src/database/new/redux-store';
import { createTheme } from 'src/ui/theme';
import { createEmotionCache } from 'src/utils/old/create-emotion-cache';

const clientSideEmotionCache = createEmotionCache();

const CustomApp = (props) => {
  const { Component, emotionCache = clientSideEmotionCache, pageProps } = props;
  const consoleWarn = console.warn;
  const SUPPRESSED_WARNINGS = [
    // React general
    'Warning: React does not recognize the',
    // Specific to MUI components
    'Failed prop type: Invalid prop `value` of type `number` supplied to `PropertyListItem`',
  ];

  useAnalytics(gtmConfig);
  useEffect(() => {
    captureAttribution();
  }, []);
  useNprogress();

  useEffect(() => {
    console.warn = function filterWarnings(msg, ...args) {
      if (
        !SUPPRESSED_WARNINGS.some((entry) => {
          return (
            typeof msg !== 'undefined' && typeof msg.includes !== 'undefined' && msg.includes(entry)
          );
        })
      ) {
        consoleWarn(msg, ...args);
      }
    };
    console.error = function filterWarnings(msg, ...args) {
      if (
        !SUPPRESSED_WARNINGS.some((entry) => {
          return (
            typeof msg !== 'undefined' && typeof msg.includes !== 'undefined' && msg.includes(entry)
          );
        })
      ) {
        consoleWarn(msg, ...args);
      }
    };
  }, []);

  const getLayout = Component.getLayout ?? ((page) => page);

  return (
    <CacheProvider value={emotionCache}>
      <Head>
        <title>easyJOBFILL</title>
        <meta
          name="viewport"
          content="initial-scale=1, width=device-width"
        />
      </Head>
      <ReduxProvider store={ReduxStore}>
        <PersistGate
          loading={null}
          persistor={reduxStorePersistor}
        >
          {/* <ReduxProvider store={store}> */}
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <SettingsProvider>
              <SettingsConsumer>
                {(settings) => {
                  // Prevent theme flicker when restoring custom settings from browser storage
                  if (!settings.isInitialized) {
                    // return null;
                  }

                  const theme = createTheme({
                    colorPreset: settings.colorPreset,
                    contrast: settings.contrast,
                    direction: settings.direction,
                    paletteMode: settings.paletteMode,
                    responsiveFontSizes: settings.responsiveFontSizes,
                  });

                  // Prevent guards from redirecting
                  // Use this to show the splash screen while looging in dynamically
                  // by setting this variable based on the log in state.
                  const showSlashScreen = false;

                  return (
                    <ThemeProvider theme={theme}>
                      <Head>
                        <meta
                          name="color-scheme"
                          content={settings.paletteMode}
                        />
                        <meta
                          name="theme-color"
                          content={theme.palette.neutral[900]}
                        />
                      </Head>
                      <RTL direction={settings.direction}>
                        <CssBaseline />
                        {showSlashScreen ? (
                          <SplashScreen />
                        ) : (
                          <>
                            {getLayout(<Component {...pageProps} />)}
                            {false && (
                              <>
                                <SettingsButton onClick={settings.handleDrawerOpen} />
                                <SettingsDrawer
                                  canReset={settings.isCustom}
                                  onClose={settings.handleDrawerClose}
                                  onReset={settings.handleReset}
                                  onUpdate={settings.handleUpdate}
                                  open={settings.openDrawer}
                                  values={{
                                    colorPreset: settings.colorPreset,
                                    contrast: settings.contrast,
                                    direction: settings.direction,
                                    paletteMode: settings.paletteMode,
                                    responsiveFontSizes: settings.responsiveFontSizes,
                                    stretch: settings.stretch,
                                    layout: settings.layout,
                                    navColor: settings.navColor,
                                  }}
                                />
                              </>
                            )}
                          </>
                        )}
                        <Toaster />
                      </RTL>
                    </ThemeProvider>
                  );
                }}
              </SettingsConsumer>
            </SettingsProvider>
          </LocalizationProvider>
          {/* </ReduxProvider> */}
        </PersistGate>
      </ReduxProvider>
    </CacheProvider>
  );
};

export default CustomApp;
