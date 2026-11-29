import Sidebar from "./../components/sidebar.js"
import Topbar from "./../components/topbar.js"

import {useState} from "react";
import {useEffect} from "react";
import {useRef} from "react";
import "../pessoas/site.css"
import "./tabelas.css";

interface Maquina{
    id: number;
    linha: number;
    tag: string;
    ativo: boolean
}

function Maquinas() {
    const [modalAberto, setModalAberto] = useState(false);
    const [linha, setLinha] = useState("");
    const [tag, setTag] = useState("");
    const [maquinas, setMaquinas] = useState<Maquina[]>([]);
    const [filtroStatus, setFiltroStatus] = useState("ativos");
    const [filtroTag, setFiltroTag] = useState("");
    const [filtroLinha, setFiltroLinha] = useState<number | undefined>();
    const [maquina, setMaquina] = useState<Maquina>();

    const [mensagem, setMensagem] = useState<{tipo: "sucesso" | "erro"; texto: string} | null>(null);
    const timerMensagem = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    function mostrarMensagem(tipo: "sucesso" | "erro", texto: string) {
        if (timerMensagem.current) clearTimeout(timerMensagem.current);

        setMensagem({tipo, texto});

        timerMensagem.current = setTimeout(() => setMensagem(null), 4000);
    }

    async function carregarMaquinas(){
        const resposta = await fetch("http://localhost:3006/maquinas")

        const dados: Maquina[] = await resposta.json();

        setMaquinas(dados);
    }

    async function editarMaquina(event: React.FormEvent<HTMLFormElement>, maquina: Maquina) {
        event.preventDefault();

        await fetch("http://localhost:3006/maquinas/update", {
            method: "PUT",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({maquina: maquina})
        })

        setMaquina(undefined);
        await carregarMaquinas();
    }

    async function alterarEstadoMaquina(maquina: Maquina) {
        if(maquina.ativo) {
            await fetch("http://localhost:3006/maquinas/deactivate", {
                method: "PATCH",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({id: maquina.id})
            })
        }else {
            await fetch("http://localhost:3006/maquinas/reactivate", {
                method: "PATCH",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({id: maquina.id})
            })
        }

        await carregarMaquinas();
    }

    async function cadastrarMaquina(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        try {
            const resposta = await fetch("http://localhost:3006/maquinas", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({tag: tag, linha: linha})
            });

            if (!resposta.ok) {
                throw new Error("Erro ao cadastrar máquina.");
            }

            await carregarMaquinas();

            setLinha("")
            setTag("")
            setModalAberto(false);
            mostrarMensagem("sucesso", "Máquina cadastrada com sucesso!");
        } catch (erro) {
            console.error("Erro ao cadastrar máquina:", erro);
            mostrarMensagem("erro", "Não foi possível cadastrar a máquina.");
        }
    }

    useEffect(() => {
        carregarMaquinas()
    }, []);

    const maquinasFiltradasStatus = maquinas.filter((maquina) => {
        if (filtroStatus === "ativos"){
            return maquina.ativo === true;
        }

        if(filtroStatus === "inativos"){
            return maquina.ativo === false;
        }

        return true;
    })

    const maquinasFiltradasTag = maquinasFiltradasStatus.filter((maquina) =>
        maquina.tag.toLowerCase().includes(filtroTag.toLowerCase())
    )

    const maquinasFiltradasLinha = maquinasFiltradasTag.filter((maquina) =>
        filtroLinha === undefined || maquina.linha === filtroLinha
    )

    return(
        <>
            <Sidebar/>

            <main className="conteudo">

                {mensagem && (
                    <div className={`toast ${mensagem.tipo}`} role="status">
                        {mensagem.texto}
                    </div>
                )}

                <section className="pagina">

                    <div className="titulo-pagina">
                        <h2>Máquinas</h2>

                        <button onClick={() => setModalAberto(true)} className="btn-cadastrar">
                            + Nova Máquina
                        </button>

                        {modalAberto && (
                            <dialog open>

                                <h2>Cadastrar Máquina</h2>

                                <form onSubmit={cadastrarMaquina}>

                                    <label htmlFor="linha">Linha:</label>

                                    <input
                                        type="number"
                                        id="linha"
                                        value={linha}
                                        onChange={(e) => setLinha(e.target.value)}
                                        required
                                    />

                                    <label htmlFor="tag">Tag:</label>

                                    <input
                                        type="text"
                                        id="tag"
                                        value={tag}
                                        onChange={(e) => setTag(e.target.value)}
                                        required
                                    />

                                    <button type="submit">
                                        Salvar
                                    </button>

                                    <button type="button" onClick={() => setModalAberto(false)}>
                                        Cancelar
                                    </button>

                                </form>

                            </dialog>
                        )}
                    </div>

                    <div className="painel painel-lista">

                        <div className="tabela-container">

                            <table className="tabela-lista tabela-maquinas">
                                <thead>
                                    <tr>
                                        <th className="col-linha">
                                            <div className="th-linha">
                                                <span className="th-titulo">Linha</span>

                                                <input
                                                    type="search"
                                                    inputMode="numeric"
                                                    className="barra-pesquisa"
                                                    placeholder="Buscar por linha..."
                                                    value={filtroLinha ?? ""}
                                                    onChange={(e) => {
                                                        const somenteNumeros = e.target.value.replace(/\D/g, "");
                                                        setFiltroLinha(
                                                            somenteNumeros === "" ? undefined : Number(somenteNumeros)
                                                        );
                                                    }}
                                                />
                                            </div>
                                        </th>

                                        <th className="col-tag">
                                            <div className="th-linha">
                                                <span className="th-titulo">TAG</span>

                                                <input
                                                    type="search"
                                                    className="barra-pesquisa"
                                                    placeholder="Buscar por tag..."
                                                    value={filtroTag}
                                                    onChange={(e) => setFiltroTag(e.target.value)}
                                                />
                                            </div>
                                        </th>

                                        <th className="col-status">
                                            <div className="th-linha">
                                                <span className="th-titulo">Status</span>

                                                <select
                                                    value={filtroStatus}
                                                    onChange={(e) => setFiltroStatus(e.target.value)}
                                                >
                                                    <option value="todos">Todos</option>
                                                    <option value="ativos">Ativos</option>
                                                    <option value="inativos">Inativos</option>
                                                </select>
                                            </div>
                                        </th>

                                        <th className="col-acoes">Ações</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {maquinasFiltradasLinha.map((maquina) => (
                                        <tr key={maquina.id}>

                                            <td>{maquina.linha}</td>

                                            <td>{maquina.tag}</td>

                                            <td>{maquina.ativo ? "Ativo" : "Inativo"}</td>

                                            <td className="col-acoes">
                                                <button onClick={() => alterarEstadoMaquina(maquina)}>
                                                    {maquina.ativo ? "Desativar" : "Ativar"}
                                                </button>

                                                <button onClick={() => setMaquina(maquina)}>
                                                    Editar
                                                </button>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>

                            </table>

                            {maquina && (
                                <dialog open>

                                    <h2>Editar Máquina</h2>

                                    <form onSubmit={(e) => editarMaquina(e, maquina)}>

                                        <label htmlFor="linhaEditar">Linha:</label>

                                        <input
                                            type="number"
                                            id="linhaEditar"
                                            value={maquina.linha}
                                            onChange={(e) => setMaquina({
                                                ...maquina,
                                                linha: Number(e.target.value)
                                            })}
                                            required
                                        />

                                        <label htmlFor="tagEditar">TAG:</label>

                                        <input
                                            type="text"
                                            id="tagEditar"
                                            value={maquina.tag}
                                            onChange={(e) => setMaquina({
                                                ...maquina,
                                                tag: e.target.value
                                            })}
                                            required
                                        />

                                        <button type="submit">Salvar</button>

                                        <button type="button" onClick={() => setMaquina(undefined)}>
                                            Cancelar
                                        </button>

                                    </form>

                                </dialog>
                            )}

                        </div>

                    </div>

                </section>

            </main>
        </>
    )
}

export default Maquinas;