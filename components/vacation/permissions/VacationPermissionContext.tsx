import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  normalizePermissionKey,
  VACATION_PAGE_QUERY_PERMISSION,
  type VacationPageId,
} from "./vacationPermissionCatalog";
import {
  DEFAULT_VACATION_CURRENT_USER,
  clearStoredPermissions,
  loadSessionPermissions,
  saveSessionPermissions,
  type VacationPermissionRecord,
} from "./vacationPermissionDefaults";
import {
  getDataScopeRowMode,
  getManagedDepartmentList,
  isMemberInDataScope,
  isPermissionRecordInDataScope,
  resolveDataScope,
  type DataScopeRowMode,
  type VacationDataScopeConfig,
  type VacationDataScopePageId,
} from "./vacationDataScope";

interface VacationPermissionContextValue {
  permissions: VacationPermissionRecord[];
  setPermissions: (records: VacationPermissionRecord[]) => void;
  currentUserName: string;
  setCurrentUserName: (name: string) => void;
  /** 当前用户是否受权限规则约束（至少匹配一条成员规则） */
  isPermissionControlled: boolean;
  hasPermission: (permissionId: string) => boolean;
  canAccessPage: (pageId: VacationPageId) => boolean;
  /** 当前用户数据权限范围（null 表示不限制） */
  dataScope: VacationDataScopeConfig | null;
  /** 管理范围内部门名称列表（null 表示全公司） */
  allowedDepartments: string[] | null;
  getRowDataScopeMode: (
    page: VacationDataScopePageId,
    department: string | undefined | null,
  ) => DataScopeRowMode;
  canOperateDataScope: (
    page: VacationDataScopePageId,
    department: string | undefined | null,
  ) => boolean;
  isPermissionRecordOperable: (record: VacationPermissionRecord) => boolean;
  isMemberInScope: (memberName: string) => boolean;
}

const VacationPermissionContext = createContext<VacationPermissionContextValue | null>(null);

function buildEffectivePermissionSet(
  permissions: VacationPermissionRecord[],
  currentUserName: string,
): Set<string> | null {
  const matched = permissions.filter((record) =>
    record.members.some((member) => member === currentUserName),
  );
  if (matched.length === 0) {
    return null;
  }
  const set = new Set<string>();
  matched.forEach((record) => {
    record.permissions.forEach((key) => {
      const id = normalizePermissionKey(key);
      if (id) set.add(id);
    });
  });
  return set;
}

export function VacationPermissionProvider({ children }: { children: ReactNode }) {
  const [permissions, setPermissionsState] = useState<VacationPermissionRecord[]>(
    () => loadSessionPermissions(),
  );
  const [currentUserName, setCurrentUserName] = useState(DEFAULT_VACATION_CURRENT_USER);

  useEffect(() => {
    clearStoredPermissions();
  }, []);

  const setPermissions = useCallback((records: VacationPermissionRecord[]) => {
    saveSessionPermissions(records);
    setPermissionsState(records);
  }, []);

  const effectiveSet = useMemo(
    () => buildEffectivePermissionSet(permissions, currentUserName),
    [permissions, currentUserName],
  );

  const isPermissionControlled = effectiveSet !== null;

  const dataScope = useMemo(
    () => resolveDataScope(permissions, currentUserName),
    [permissions, currentUserName],
  );

  const allowedDepartments = useMemo(
    () => getManagedDepartmentList(dataScope),
    [dataScope],
  );

  const getRowDataScopeMode = useCallback(
    (page: VacationDataScopePageId, department: string | undefined | null) =>
      getDataScopeRowMode(page, department, dataScope),
    [dataScope],
  );

  const canOperateDataScope = useCallback(
    (page: VacationDataScopePageId, department: string | undefined | null) =>
      getDataScopeRowMode(page, department, dataScope) === "show",
    [dataScope],
  );

  const isPermissionRecordOperable = useCallback(
    (record: VacationPermissionRecord) =>
      isPermissionRecordInDataScope(record, dataScope),
    [dataScope],
  );

  const isMemberInScope = useCallback(
    (memberName: string) => isMemberInDataScope(memberName, dataScope),
    [dataScope],
  );

  const hasPermission = useCallback(
    (permissionId: string) => {
      if (!effectiveSet) return true;
      return effectiveSet.has(permissionId);
    },
    [effectiveSet],
  );

  const canAccessPage = useCallback(
    (pageId: VacationPageId) => {
      const queryId = VACATION_PAGE_QUERY_PERMISSION[pageId];
      if (pageId === "leave-record-query") {
        return hasPermission(queryId) || hasPermission("query-record");
      }
      return hasPermission(queryId);
    },
    [hasPermission],
  );

  const value = useMemo(
    () => ({
      permissions,
      setPermissions,
      currentUserName,
      setCurrentUserName,
      isPermissionControlled,
      hasPermission,
      canAccessPage,
      dataScope,
      allowedDepartments,
      getRowDataScopeMode,
      canOperateDataScope,
      isPermissionRecordOperable,
      isMemberInScope,
    }),
    [
      permissions,
      setPermissions,
      currentUserName,
      isPermissionControlled,
      hasPermission,
      canAccessPage,
      dataScope,
      allowedDepartments,
      getRowDataScopeMode,
      canOperateDataScope,
      isPermissionRecordOperable,
      isMemberInScope,
    ],
  );

  return (
    <VacationPermissionContext.Provider value={value}>
      {children}
    </VacationPermissionContext.Provider>
  );
}

export function useVacationPermission() {
  const ctx = useContext(VacationPermissionContext);
  if (!ctx) {
    throw new Error("useVacationPermission must be used within VacationPermissionProvider");
  }
  return ctx;
}

/** 在无 Provider 时安全降级为全部权限（便于单页调试） */
export function useVacationPermissionOptional() {
  return useContext(VacationPermissionContext);
}
