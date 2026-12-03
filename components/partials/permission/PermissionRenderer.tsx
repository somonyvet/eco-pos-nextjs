import {FC, ReactNode} from "react";
import {hasPermission} from "@utils/permissionHelper";

interface Props {
    permission: string;
    children: ReactNode;
}

const PermissionRenderer: FC<Props> = ({permission, children}) => {
    if (!hasPermission(permission))
        return null;

    return children;
}

export default PermissionRenderer