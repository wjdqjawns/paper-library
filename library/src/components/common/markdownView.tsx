import 'katex/dist/katex.min.css'
import Markdown from 'react-markdown'
import rehypeKatex from 'rehype-katex'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'

/**
 * 노트에는 템플릿의 <div style="display: grid"> 같은 HTML 이 섞여 있으므로 HTML 을 허용하되,
 * 스크립트와 이벤트 속성은 걸러낸다. style/class 는 레이아웃과 수식 표시에 필요해 남긴다.
 */
const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    '*': [...(defaultSchema.attributes?.['*'] ?? []), 'className', 'style'],
  },
}

/** 이 파일은 마크다운 관련 패키지가 무거워서 노트를 열 때만 불러온다 (React.lazy). */
export default function MarkdownView({ source }: { source: string }) {
  return (
    <div className="md">
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, schema], rehypeKatex]}
        components={{
          // 노트 안의 링크는 새 탭에서 연다.
          a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
        }}
      >
        {source}
      </Markdown>
    </div>
  )
}
