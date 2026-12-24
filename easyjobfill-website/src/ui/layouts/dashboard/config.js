import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import SvgIcon from '@mui/material/SvgIcon';

import HelpCircle from '@untitled-ui/icons-react/build/esm/HelpCircle';
import Settings04Icon from '@untitled-ui/icons-react/build/esm/Settings04';
import Link01Icon from '@untitled-ui/icons-react/build/esm/Link01';
import Edit05Icon from '@untitled-ui/icons-react/build/esm/Edit05';

import Building04Icon from 'src/ui/icons/untitled-ui/duocolor/building-04';
import CreditCard01Icon from 'src/ui/icons/untitled-ui/duocolor/credit-card-01';
import File01Icon from 'src/ui/icons/untitled-ui/duocolor/file-01';
import File04 from 'src/ui/icons/untitled-ui/duocolor/file-04';
import HomeSmileIcon from 'src/ui/icons/untitled-ui/duocolor/home-smile';
import LineChartUp04Icon from 'src/ui/icons/untitled-ui/duocolor/line-chart-up-04';
import MessageChatSquareIcon from 'src/ui/icons/untitled-ui/duocolor/message-chat-square';
import PlayCircle from 'src/ui/icons/untitled-ui/duocolor/play-circle';
import Users03Icon from 'src/ui/icons/untitled-ui/duocolor/users-03';

import { paths } from 'src/paths';
import { RestApiConstants } from 'src/rest-api/new';
import { APP_SETTING_IDS, useAppSetting } from 'src/rest-api/new/app-settings-api';
import { DEFAULT_SIDE_MENU_ITEMS } from 'src/constants/default-app-settings';

const icon = (Component) => (
  <SvgIcon fontSize="small">
    <Component />
  </SvgIcon>
);

const MENU_ICONS = {
  link: Link01Icon,
  file: File01Icon,
  form: File04,
  video: PlayCircle,
  chart: LineChartUp04Icon,
};

const isExternalUrl = (url) => /^https?:\/\//i.test(url || '') || /\.[a-z0-9]{2,5}$/i.test(url || '');

export const useSections = () => {
  const logInUser = useSelector(
    (state) => state.ejfRequestData?.[RestApiConstants.RequestUris.LOG_IN_USER]
  );
  const resourceMenuItems = useAppSetting(APP_SETTING_IDS.SIDE_MENU, DEFAULT_SIDE_MENU_ITEMS);

  return useMemo(() => {
    const user = logInUser?.user;
    const accountType = user?.accountType;
    const isOperator =
      accountType === 'recruiter' ||
      accountType === 'employee' ||
      accountType === 'searchFirm';
    const isAdminMasquerading = typeof user?.adminAuthenticationKey !== 'undefined';

    const sections = [];

    if (accountType === 'admin' || isAdminMasquerading) {
      sections.push({
        subheader: 'Admin',
        items: [
          {
            title: 'User Log In',
            path: paths.dashboard.adminUserLogIn.index,
            icon: icon(Users03Icon),
          },
          {
            title: 'Site Settings',
            path: paths.dashboard.adminSettings.index,
            icon: icon(Edit05Icon),
          },
        ],
      });
    }

    const workspaceItems = [
      {
        title: 'Overview',
        path: paths.dashboard.index,
        icon: icon(HomeSmileIcon),
      },
    ];

    if (isOperator) {
      const jobsItems = [{ title: 'List', path: paths.dashboard.jobs.index }];
      if (accountType === 'employee' || accountType === 'searchFirm') {
        jobsItems.push({ title: 'Add', path: paths.dashboard.jobs.edit });
      }

      const candidatesItems = [{ title: 'List', path: paths.dashboard.candidates.index }];
      if (accountType === 'recruiter') {
        candidatesItems.push({ title: 'Add', path: paths.dashboard.candidates.edit });
      }

      workspaceItems.push(
        {
          title: 'Jobs',
          path: paths.dashboard.jobs.index,
          icon: icon(Building04Icon),
          items: jobsItems,
        },
        {
          title: 'Candidates',
          path: paths.dashboard.candidates.index,
          icon: icon(Users03Icon),
          items: candidatesItems,
        },
        {
          title: 'Messages',
          path: paths.dashboard.messages,
          icon: icon(MessageChatSquareIcon),
        }
      );
    }

    sections.push({
      subheader: 'Workspace',
      items: workspaceItems,
    });

    // Resources: edited by the admin in Admin > Site Settings.
    const resourceItems = (resourceMenuItems || [])
      .filter((item) => item && item.title && item.url)
      .filter((item) => !Array.isArray(item.audiences) || item.audiences.includes(accountType))
      .map((item) => ({
        title: item.title,
        path: item.url,
        icon: icon(MENU_ICONS[item.icon] || Link01Icon),
        external: isExternalUrl(item.url),
      }));
    // Built in: always available to recruiters, whatever is set in Site Settings.
    if (accountType === 'recruiter') {
      resourceItems.unshift({
        title: 'Interview Notes Template',
        path: paths.dashboard.interviewNotes.index,
        icon: icon(File04),
      });
    }
    if (isOperator && resourceItems.length > 0) {
      sections.push({
        subheader: 'Resources',
        items: resourceItems,
      });
    }

    if (isOperator) {
      const accountItems = [];
      if (accountType === 'recruiter') {
        accountItems.push({
          title: 'Subscriptions',
          path: paths.dashboard.subscriptions.index,
          icon: icon(CreditCard01Icon),
        });
      }
      accountItems.push(
        {
          title: 'Account Settings',
          path: paths.dashboard.accountSettings.index,
          icon: icon(Settings04Icon),
        },
        {
          title: 'Support / Help',
          path: paths.dashboard.contactUs.index,
          icon: icon(HelpCircle),
        }
      );
      sections.push({
        subheader: 'Account',
        items: accountItems,
      });
    }

    return sections;
  }, [logInUser, resourceMenuItems]);
};
