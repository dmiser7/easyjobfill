/**
 * File:
 *     index.js
 *
 * Description:
 *     App images index
 */

import easyjobfillLogo from './easyjobfill-logo.png';
import easyjobfillTextBlack from './easyjobfill-text-black.png';
import easyjobfillTextWhite from './easyjobfill-text-white.png';
import easyjobfillTextAndSloganBlack from './easyjobfill-text-and-slogan-black.png';
import easyjobfillTextAndSloganWhite from './easyjobfill-text-and-slogan-white.png';

import icActionAddBlack from './black/ic_action_add.png';
import icActionArrowLeftBlack from './black/ic_action_arrow_left.png';
import icActionCollapseBlack from './black/ic_action_collapse.png';
import icActionDocumentBlack from './black/ic_action_document.png';
import icActionDownloadBlack from './black/ic_action_download.png';
import icActionDragBlack from './black/ic_action_drag.png';
import icActionDropBlack from './black/ic_action_drop.png';
import icActionExpandBlack from './black/ic_action_expand.png';
import icActionFlagBlack from './black/ic_action_flag.png';
import icActionFolderOpenBlack from './black/ic_action_folder_open.png';
import icActionFolderClosedBlack from './black/ic_action_folder_closed.png';
import icActionStarSolidBlack from './black/ic_action_star_10.png';

import icActionAddGray from './holo-light/ic_action_add.png';
import icActionCollapseGray from './holo-light/ic_action_collapse.png';
import icActionDocumentGray from './holo-light/ic_action_document.png';
import icActionDownloadGray from './holo-light/ic_action_download.png';
import icActionDragGray from './holo-light/ic_action_drag.png';
import icActionDropGray from './holo-light/ic_action_drop.png';
import icActionExpandGray from './holo-light/ic_action_expand.png';
import icActionFlagGray from './holo-light/ic_action_flag.png';
import icActionFolderOpenGray from './holo-light/ic_action_folder_open.png';
import icActionFolderClosedGray from './holo-light/ic_action_folder_closed.png';
import icActionStarSolidGray from './holo-light/ic_action_star_10.png';

import icActionArrowLeftWhite from './white/ic_action_arrow_left.png';
import icActionMailWhite from './white/ic_action_mail.png';

import icYellowStar from './other/icons8-star-96.png';

// Need this to access images by name.
// E.g. import * as AssetImagesByName from '../../../assets/images/index';
//      AssetImagesByName['easyjobfillTextAndSloganBlack']
export const AssetImagesByName = {
  easyjobfillLogo,
  easyjobfillTextBlack,
  easyjobfillTextWhite,
  easyjobfillTextAndSloganBlack,
  easyjobfillTextAndSloganWhite,

  icActionAddBlack,
  icActionArrowLeftBlack,
  icActionCollapseBlack,
  icActionDocumentBlack,
  icActionDownloadBlack,
  icActionDragBlack,
  icActionDropBlack,
  icActionExpandBlack,
  icActionFlagBlack,
  icActionFolderOpenBlack,
  icActionFolderClosedBlack,
  icActionStarSolidBlack,

  icActionAddGray,
  icActionCollapseGray,
  icActionDocumentGray,
  icActionDownloadGray,
  icActionDragGray,
  icActionDropGray,
  icActionExpandGray,
  icActionFlagGray,
  icActionFolderOpenGray,
  icActionFolderClosedGray,
  icActionStarSolidGray,

  icActionArrowLeftWhite,
  icActionMailWhite,

  icYellowStar,
};

// Export defaults so the images can be accessed directly rather than by name.
// E.g. import AssetImages from '../../../assets/images';
//      AssetImages.easyjobfillTextAndSloganBlack
export default {
  ...AssetImagesByName,
};
