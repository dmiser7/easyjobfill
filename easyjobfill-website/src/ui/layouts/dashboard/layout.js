import { useEffect } from 'react';
import PropTypes from 'prop-types';

import { useSettings } from 'src/ui/hooks/use-settings';
import { useRouter } from 'src/ui/hooks/use-router';
import { usePathname } from 'src/ui/hooks/use-pathname';
import { mustChoosePlan, isPathAllowedWithoutPlan } from 'src/utils/new/plan-access';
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
  const pathname = usePathname();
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
    // Recruiters without a paid plan (new sign-ups, or everyone after the Free plan ends)
    // can only open the plans, payment and account settings pages.
    if (mustChoosePlan(userObje) && !isPathAllowedWithoutPlan(pathname)) {
      router.replace(paths.dashboard.subscriptions.index);
    }
  }, [logInUser, pathname]);

  // Return null if the user object is undefined so that the side bar and rest of the
  // layout doesn't show up for a split second before automatically navigating back
  // to the log in screen.
  if (logInUser?.user === undefined) {
    return null;
  }
  // Same for a page that is about to redirect to the plans page.
  if (mustChoosePlan(logInUser.user) && !isPathAllowedWithoutPlan(pathname)) {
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
