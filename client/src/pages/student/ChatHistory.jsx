import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchChats } from '../../features/chat/chatSlice'
import { Empty, ErrorBox, Loader, SpeechButton } from '../../components/UI'
import MarkdownContent from '../../components/MarkdownContent'
import TeaLogo from '../../components/TeaLogo'

export default function ChatHistory() {
  const dispatch = useDispatch()
  const { data, loading, error } = useSelector((state) => state.chat)

  useEffect(() => {
    dispatch(fetchChats())
    return () => window.speechSynthesis?.cancel()
  }, [dispatch])

  return <>
    <header className="page-head"><div><p className="eyebrow">Jejak belajar</p><h1>Riwayat Chat</h1><p>Lihat kembali pertanyaan dan jawaban dari TeA.</p></div></header>
    <ErrorBox message={error} />
    {loading ? <Loader /> : data.length ? <div className="history-list">{data.map((chat) => <article key={chat.id}>
      <div className="history-meta"><span>{chat.Course?.name || 'Kelas'}</span>{chat.Material && <span>• {chat.Material.title}</span>}<time>{new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(chat.createdAt))}</time></div>
      <h3>Kamu bertanya</h3><p>{chat.question}</p>
      <div className="history-answer"><b><TeaLogo className="mini-tea" size={26} /> Jawaban TeA</b><MarkdownContent>{chat.answer}</MarkdownContent><SpeechButton text={chat.answer} /></div>
    </article>)}</div> : <Empty art="notes" title="Belum ada riwayat" text="Mulai bertanya kepada TeA untuk menyimpan percakapanmu." />}
  </>
}
