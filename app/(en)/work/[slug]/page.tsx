import {
  ProjectPage,
  projectMetadata,
  paths,
  type Params,
} from "../../../ProjectPage";
export function generateStaticParams() {
  return paths();
}
export async function generateMetadata({ params }: Params) {
  return projectMetadata("en", (await params).slug);
}
export default async function Page({ params }: Params) {
  return <ProjectPage lang="en" slug={(await params).slug} />;
}
