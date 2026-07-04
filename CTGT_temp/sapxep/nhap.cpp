#include <bits/stdc++.h>
using namespace std;

bool isValid(string s)
{
        if(s.size()%2!=0) return false;

        stack = [];
        
}
int main()
{
    string s = "({[]})";

    cout << isValid(s);
    return 0;
}

/*
if(c== '(' ||c== '{' || c== '[')
                st.push(c);
                else{
                    if(st.empty())
                        return false;
                    else
                        st.pop();
                }
                if(c== '(' ||c== '{' || c== '[')
                    st.push(c);
                else{
                    if(st.empty())
                        return false;
                    else
                        st.pop();
                }
                if(c== '(' ||c== '{' || c== '[')
                    st.push(c);
                else{
                    if(st.empty())
                        return false;
                    else
                        st.pop();
                }

if(c== '(')
                    st.push(c);
                else{
                    if(st.empty())
                        return false;
                    else
                    st.pop();
                }
                if(c== '[')
                    st.push(c);
                else{
                    if(st.empty())
                        return false;
                    else
                        st.pop();
                }
                if(c== '{')
                    st.push(c);
                else{
                    if(st.empty())
                        return false;
                    else
                        st.pop();
                }
*/