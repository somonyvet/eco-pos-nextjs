import {NextApiRequest, NextApiResponse} from "next";
import {validateRequiredFields} from "@/validators/validations";
// import User from "@/models/user";
import {errorHandler, responseHelper} from "@/pages/api/utils/responseHelper";
// import bcrypt from "bcrypt";
import {RoleEnum} from "@/components/types/enums/role.enum";
import {PermissionsOnRole} from "@/components/types/enums/permission.enum";
import jwt from "jsonwebtoken";
import {verifyToken} from "@/validators/token-validator";

// Temporary dummy account for UI work.
const DUMMY_USERNAME = "Axiom";
const DUMMY_PASSWORD = "Axiom123";

export class AuthService {
    async login(req: NextApiRequest, res: NextApiResponse) {
        try {
            const {username, password} = req.body;

            validateRequiredFields(res, {username, password});

            // Database login disabled while building the UI. Uncomment to restore.
            // const user = await User.findOne({username}).lean();
            //
            // if (!user)
            //     responseHelper(res, {
            //         status: 400,
            //         success: false,
            //         message: "Invalid user"
            //     })
            //
            // await bcrypt.compare(password, user.password).then(result => {
            //     if (!result)
            //         responseHelper(res, {
            //             status: 401,
            //             success: false,
            //             message: "Invalid credential"
            //         })
            //
            //     delete user["password"];
            //     user["permissions"] = PermissionsOnRole[user.role];
            //
            //     const token = jwt.sign(user, process.env.JWT_SECRET!, {expiresIn: '1d'});
            //
            //     responseHelper(res, {
            //         status: 200,
            //         success: true,
            //         data: {
            //             accessToken: token,
            //             user
            //         }
            //     })
            // })

            // Temporary dummy login (no database): username Axiom, password Axiom123
            if (username !== DUMMY_USERNAME || password !== DUMMY_PASSWORD)
                return responseHelper(res, {
                    status: 401,
                    success: false,
                    message: "Invalid credential"
                })

            const dummyUser: Record<string, any> = {
                _id: "000000000000000000000001",
                name: "Axiom",
                username: DUMMY_USERNAME,
                role: RoleEnum.ADMIN,
                email: "",
                phone: "",
                active: true,
                permissions: PermissionsOnRole[RoleEnum.ADMIN]
            };

            const token = jwt.sign(dummyUser, process.env.JWT_SECRET!, {expiresIn: '1d'});

            return responseHelper(res, {
                status: 200,
                success: true,
                data: {
                    accessToken: token,
                    user: dummyUser
                }
            })
        } catch (err) {
            errorHandler(res, err);
        }
    }

    async getProfile(req: NextApiRequest, res: NextApiResponse) {
        try {
            verifyToken({req, res, returnDecoded: true});
        } catch (err) {
            errorHandler(res, err);
        }
    }
}