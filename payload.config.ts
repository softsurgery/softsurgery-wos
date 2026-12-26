import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import path from "path";
import { buildConfig } from "payload";
import { fileURLToPath } from "url";
import { Users } from "./src/payload/collections/Users";
import { Groups } from "./src/payload/collections/Groups";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: "- softsurgery Web OS",
      icons: [
        {
          rel: "icon",
          type: "image/png",
          url: "/logo.png",
        },
      ],
    },
    components: {
      graphics: {
        Logo: "/src/components/payload/CustomLogo#Logo",
        Icon: "/src/components/payload/CustomLogo#Icon",
      },
      views: {
        Dashboard: {
          Component:
            "/src/components/payload/RedirectDashboard#RedirectDashboard",
        },
      },
    },
  },
  collections: [Users, Groups],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "web-visualizer-secret-key-123456789",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    pool: {
      connectionString:
        process.env.DATABASE_URI ||
        process.env.POSTGRES_URL ||
        "postgres://postgres:postgres@127.0.0.1:5432/web_visualizer",
    },
  }),
});
