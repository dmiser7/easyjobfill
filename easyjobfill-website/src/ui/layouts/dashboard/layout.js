import { useEffect } from 'react';
import PropTypes from 'prop-types';

import { useSettings } from 'src/ui/hooks/use-settings';
import { useRouter } from 'src/ui/hooks/use-router';
import { paths } from 'src/paths';

import { useSections } from './config';
import { HorizontalLayout } from './horizontal-layout';
import { VerticalLayout } from './vertical-layout';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { useSelector } from 'react-redux';

export const Layout = (props) => {
  const router = useRouter();
  const settings = useSettings();
  const sections = useSections();
  const logInUser = useSelector(
    (state) => state.ejfRequestData?.[RestApiConstants.RequestUris.LOG_IN_USER]
  );

  useEffect(() => {
    let userObje = logInUser?.user;
    if (typeof userObje === 'undefined') {
      router.push(paths.auth.login);
      return;
    }
  }, [logInUser]);

  // Return null if the user object is undefined so that the side bar and rest of the
  // layout doesn't show up for a split second before automatically navigating back
  // to the log in screen.
  if (logInUser?.user === undefined) {
    return null;
  }

  if (settings.layout === 'horizontal') {
    return (
      <HorizontalLayout
        sections={sections}
        navColor={settings.navColor}
        {...props}
      />
    );
  }

  return (
    <VerticalLayout
      sections={sections}
      navColor={settings.navColor}
      {...props}
    />
  );
};

Layout.propTypes = {
  children: PropTypes.node,
};
