import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import SvgIcon from '@mui/material/SvgIcon';

import HelpCircle from '@untitled-ui/icons-react/build/esm/HelpCircle';
import Settings04Icon from '@untitled-ui/icons-react/build/esm/Settings04';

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

const icon = (Component) => (
  <SvgIcon fontSize="small">
    <Component />
  </SvgIcon>
);

export const useSections = () => {
  const logInUser = useSelector(
    (state) => state.ejfRequestData?.[RestApiConstants.RequestUris.LOG_IN_USER]
  );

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

    if (accountType === 'recruiter') {
      sections.push({
        subheader: 'Resources',
        items: [
          {
            title: 'DLM PRO',
            path: 'https://dlmprofessional.com/',
            icon: icon(LineChartUp04Icon),
            external: true,
          },
          {
            title: 'W9 Form',
            path: 'https://app.hellosign.com/s/Lu0F7lVj',
            icon: icon(File04),
            external: true,
          },
          {
            title: 'ACH Direct Deposit Form',
            path: 'https://app.hellosign.com/s/CBwin8Ue',
            icon: icon(File04),
            external: true,
          },
          {
            title: 'Submission Template',
            path: '/documents/submission_template.docx',
            icon: icon(File01Icon),
            external: true,
          },
          {
            title: 'Getting Started Video',
            path: 'https://zoom.us/rec/share/Bt8Ko7SSh9BdADujLHl6Mx2GFTrb12zL6RxjsZtgyNxYA9P7SxDBJO7Uws8xHxYg.7W_rIpcD2QRBx5Lr',
            icon: icon(PlayCircle),
            external: true,
          },
        ],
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
  }, [logInUser]);
};
