# Sistema de autenticação vanilla

Criei esse projeto como um exercício para entender que tipo de decisões que as bibliotecas e frameworks fazem por baixo dos panos e que tipo de problemas elas resolvem.

Foi implementado apenas o essencial: registro, login, logout, criação de sessão, armazenamento da sessão, cookie de autenticação e middleware de verificação. 

## Desafios técnicos

Ao remover frameworks e bibliotecas ficou nítido a quantidade de problemas que eles resolvem, até mesmo coisas simples como ler o corpo de requisição e serializar respostas.

Entre os problemas encontrados, um deles foi fazer roteamento sem abstração, por conta do escopo do projeto escolhi  fazer de forma manual criando um arquivo routes.ts que tem todas as rotas.

O sistema foi desenhado como stateful. Isso significa que o servido guarda todo o siclo de vida da sessão. Isso simplifica invalidação de sessões, logout, revogação por servidor e políticas como sessão única por usuário. O custo é manter infraestrutura de estado, mas o ganho é controle total sobre o ciclo de vida da autenticação.

O transporte da sessão é feito por cookie. Cookies permitem escopo por domínio, controle de envio automático, flags como HttpOnly e SameSite.