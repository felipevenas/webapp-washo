import type { SVGProps } from 'react'
import AddOutlined from '@mui/icons-material/AddOutlined'
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined'
import BadgeOutlined from '@mui/icons-material/BadgeOutlined'
import BlockOutlined from '@mui/icons-material/BlockOutlined'
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import ChevronLeftOutlined from '@mui/icons-material/ChevronLeftOutlined'
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined'
import CloseOutlined from '@mui/icons-material/CloseOutlined'
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined'
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined'
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined'
import DirectionsCarOutlined from '@mui/icons-material/DirectionsCarOutlined'
import EditOutlined from '@mui/icons-material/EditOutlined'
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined'
import GroupOutlined from '@mui/icons-material/GroupOutlined'
import InfoOutlined from '@mui/icons-material/InfoOutlined'
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined'
import KeyOutlined from '@mui/icons-material/KeyOutlined'
import LightModeOutlined from '@mui/icons-material/LightModeOutlined'
import LinkOutlined from '@mui/icons-material/LinkOutlined'
import LogoutOutlined from '@mui/icons-material/LogoutOutlined'
import MenuOutlined from '@mui/icons-material/MenuOutlined'
import MoreHorizOutlined from '@mui/icons-material/MoreHorizOutlined'
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import PersonAddAlt1Outlined from '@mui/icons-material/PersonAddAlt1Outlined'
import PersonOutlineOutlined from '@mui/icons-material/PersonOutlineOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import SearchOutlined from '@mui/icons-material/SearchOutlined'
import SettingsOutlined from '@mui/icons-material/SettingsOutlined'
import SpaceDashboardOutlined from '@mui/icons-material/SpaceDashboardOutlined'
import TableChartOutlined from '@mui/icons-material/TableChartOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined'
import WaterDropOutlined from '@mui/icons-material/WaterDropOutlined'
import WavesOutlined from '@mui/icons-material/WavesOutlined'
import WhatsApp from '@mui/icons-material/WhatsApp'
import { cn } from '@/shared/utils/cn'

/**
 * Ícones do produto: Material Icons (MUI), variante Outlined. Os nomes em português
 * são o vocabulário do app; trocar um ícone é trocar só esta tabela.
 */
const ICONES = {
  mais: AddOutlined,
  fechar: CloseOutlined,
  buscar: SearchOutlined,
  calendario: CalendarMonthOutlined,
  pessoas: GroupOutlined,
  pessoa: PersonOutlineOutlined,
  caixa: Inventory2Outlined,
  brilho: AutoAwesomeOutlined,
  engrenagem: SettingsOutlined,
  carro: DirectionsCarOutlined,
  gota: WaterDropOutlined,
  check: CheckOutlined,
  alerta: WarningAmberOutlined,
  info: InfoOutlined,
  editar: EditOutlined,
  lixeira: DeleteOutlineOutlined,
  link: LinkOutlined,
  copiar: ContentCopyOutlined,
  sair: LogoutOutlined,
  relogio: ScheduleOutlined,
  setaEsquerda: ChevronLeftOutlined,
  setaDireita: ChevronRightOutlined,
  setaBaixo: ExpandMoreOutlined,
  sol: LightModeOutlined,
  lua: DarkModeOutlined,
  menu: MenuOutlined,
  maisOpcoes: MoreHorizOutlined,
  sino: NotificationsNoneOutlined,
  cracha: BadgeOutlined,
  painel: SpaceDashboardOutlined,
  dinheiro: PaymentsOutlined,
  tendencia: TrendingUpOutlined,
  ondas: WavesOutlined,
  tabela: TableChartOutlined,
  whatsapp: WhatsApp,
  convidar: PersonAddAlt1Outlined,
  chave: KeyOutlined,
  bloquear: BlockOutlined,
} as const

export type NomeIcone = keyof typeof ICONES

interface IconeProps extends Pick<SVGProps<SVGSVGElement>, 'className' | 'style'> {
  nome: NomeIcone
  pequeno?: boolean
  /** Ícone sozinho precisa de rótulo; ao lado de texto fica oculto do leitor de tela. */
  rotulo?: string
}

export function Icone({ nome, pequeno, rotulo, className, style }: IconeProps) {
  const Componente = ICONES[nome]
  return (
    <Componente
      className={cn('ws-icon', 'app-icone', pequeno && 'ws-icon--sm', className)}
      style={style}
      titleAccess={rotulo}
      aria-hidden={rotulo ? undefined : true}
    />
  )
}
