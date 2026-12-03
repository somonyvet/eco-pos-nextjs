import {Button} from "@ui/button";
import {MoveLeft} from "lucide-react";
import React, {FC} from "react";
import {useRouter} from "next/router";

const BackBtn: FC<{backRoute?: string}> = ({backRoute}) => {
    const router = useRouter();

    return <Button variant="ghost" className="rounded-[99rem]" onClick={() => backRoute ? router.push(backRoute) : router.back()}><MoveLeft/> Back</Button>
}

export default BackBtn