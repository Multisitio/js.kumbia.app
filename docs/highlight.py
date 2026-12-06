from html import escape
from pygments.lexers import get_lexer_by_name
from pygments.token import Comment, Keyword, Literal, Name, Operator, Punctuation

GROUPS = (
	(Name.Tag, 'tag'), (Name.Attribute, 'attribute'), (Name.Builtin, 'property'),
	(Name.Variable, 'property'), (Name.Function, 'function'), (Keyword, 'keyword'),
	(Literal.String, 'string'), (Literal.Number, 'number'), (Comment, 'comment'),
	(Operator, 'punctuation'), (Punctuation, 'punctuation'),
)


def highlight(source, language):
	parts = list(get_lexer_by_name(language).get_tokens_unprocessed(source))
	if ''.join(value for _, _, value in parts) != source:
		raise ValueError(f'The {language} lexer changed the source')

	result = []
	for _, kind, value in parts:
		safe = escape(value, quote=False)
		token = next((name for group, name in GROUPS if kind in group), None)
		result.append(f'<span data-token="{token}">{safe}</span>' if token and value.strip() else safe)
	return ''.join(result)
