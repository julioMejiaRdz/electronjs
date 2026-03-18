import type { JSX } from 'react'
import {
  ArrowPathIcon,
  DocumentArrowDownIcon,
  PaperClipIcon,
  UserMinusIcon,
  UserPlusIcon,
  ChatBubbleBottomCenterIcon,
  PlusCircleIcon,
  PencilSquareIcon
} from '@heroicons/react/24/outline'
import type { NotificationType } from '@/types/index'

export const notificationIcons: Record<NotificationType, JSX.Element> = {
  task_assigned: <DocumentArrowDownIcon />,
  task_status_changed: <ArrowPathIcon />,
  project_team_added: <UserPlusIcon />,
  project_team_removed: <UserMinusIcon />,
  task_note_added: <PencilSquareIcon />,
  project_resource_added: <PaperClipIcon />,
  project_comment_added: <ChatBubbleBottomCenterIcon />,
  workspace_member_added: <UserPlusIcon />,
  workspace_member_removed: <UserMinusIcon />,
  task_created: <PlusCircleIcon />,
  project_member_joined: <UserPlusIcon />
}
